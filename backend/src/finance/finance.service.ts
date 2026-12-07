import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { OrderStatus, Prisma, TransactionType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateTransactionDto,
  QueryTransactionsDto,
  SummaryQueryDto,
  UpdateTransactionDto,
} from './finance.dto';

// Status pesanan yang dianggap sebagai pendapatan (sama seperti dashboard admin)
const REVENUE_STATUSES = [
  OrderStatus.PAID,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
  OrderStatus.COMPLETED,
];

const ONLINE_CATEGORY_LABEL = 'Penjualan Online (Otomatis)';
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

interface FilterInput {
  type?: TransactionType;
  category?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}

@Injectable()
export class FinanceService {
  private readonly logger = new Logger(FinanceService.name);

  constructor(private prisma: PrismaService) {}

  // ---------------------------------------------------------------- helpers

  private buildWhere(q: FilterInput): Prisma.FinanceTransactionWhereInput {
    const where: Prisma.FinanceTransactionWhereInput = {};

    if (q.type) where.type = q.type;
    if (q.category) where.category = q.category;

    if (q.startDate || q.endDate) {
      const range: Prisma.DateTimeFilter = {};
      if (q.startDate) range.gte = new Date(q.startDate.slice(0, 10));
      if (q.endDate) range.lte = new Date(q.endDate.slice(0, 10));
      where.transactionDate = range;
    }

    if (q.search) {
      where.OR = [
        { description: { contains: q.search, mode: 'insensitive' } },
        { category: { contains: q.search, mode: 'insensitive' } },
        { note: { contains: q.search, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  private serialize(t: any) {
    return {
      id: t.id,
      type: t.type,
      category: t.category,
      amount: Number(t.amount),
      description: t.description,
      note: t.note,
      transactionDate: t.transactionDate.toISOString().slice(0, 10),
      createdBy: t.createdBy?.fullName ?? null,
      createdAt: t.createdAt,
    };
  }

  private async audit(userId: string, action: string, details: string) {
    try {
      await this.prisma.auditLog.create({ data: { userId, action, details } });
    } catch (err) {
      this.logger.warn(`Gagal menulis audit log: ${(err as Error).message}`);
    }
  }

  private async findOrFail(id: string) {
    const trx = await this.prisma.financeTransaction.findUnique({ where: { id } });
    if (!trx) throw new NotFoundException('Transaksi tidak ditemukan');
    return trx;
  }

  // ---------------------------------------------------------------- CRUD

  async findAll(q: QueryTransactionsDto) {
    const page = q.page ?? 1;
    const limit = q.limit ?? 20;
    const where = this.buildWhere(q);

    const [items, total, sums] = await Promise.all([
      this.prisma.financeTransaction.findMany({
        where,
        include: { createdBy: { select: { fullName: true } } },
        orderBy: [{ transactionDate: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.financeTransaction.count({ where }),
      this.prisma.financeTransaction.groupBy({
        by: ['type'],
        where,
        _sum: { amount: true },
      }),
    ]);

    const sumOf = (type: TransactionType) =>
      Number(sums.find((s) => s.type === type)?._sum.amount || 0);

    return {
      items: items.map((i) => this.serialize(i)),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      totals: {
        income: sumOf(TransactionType.INCOME),
        expense: sumOf(TransactionType.EXPENSE),
      },
    };
  }

  async findAllForExport(q: QueryTransactionsDto) {
    const items = await this.prisma.financeTransaction.findMany({
      where: this.buildWhere(q),
      include: { createdBy: { select: { fullName: true } } },
      orderBy: [{ transactionDate: 'desc' }, { createdAt: 'desc' }],
      take: 10000,
    });
    return items.map((i) => this.serialize(i));
  }

  async create(userId: string, dto: CreateTransactionDto) {
    const trx = await this.prisma.financeTransaction.create({
      data: {
        type: dto.type,
        category: dto.category.trim(),
        amount: dto.amount,
        description: dto.description.trim(),
        note: dto.note?.trim() || null,
        transactionDate: new Date(dto.transactionDate.slice(0, 10)),
        createdById: userId,
      },
      include: { createdBy: { select: { fullName: true } } },
    });

    await this.audit(
      userId,
      'FINANCE_CREATE',
      `${dto.type} Rp ${dto.amount} | ${dto.category} | ${dto.description}`,
    );

    return this.serialize(trx);
  }

  async update(userId: string, id: string, dto: UpdateTransactionDto) {
    await this.findOrFail(id);

    const data: Prisma.FinanceTransactionUncheckedUpdateInput = {};
    if (dto.type !== undefined) data.type = dto.type;
    if (dto.category !== undefined) data.category = dto.category.trim();
    if (dto.amount !== undefined) data.amount = dto.amount;
    if (dto.description !== undefined) data.description = dto.description.trim();
    if (dto.note !== undefined) data.note = dto.note.trim() || null;
    if (dto.transactionDate !== undefined) {
      data.transactionDate = new Date(dto.transactionDate.slice(0, 10));
    }

    const trx = await this.prisma.financeTransaction.update({
      where: { id },
      data,
      include: { createdBy: { select: { fullName: true } } },
    });

    await this.audit(userId, 'FINANCE_UPDATE', `Ubah transaksi ${id}`);

    return this.serialize(trx);
  }

  async remove(userId: string, id: string) {
    const trx = await this.findOrFail(id);
    await this.prisma.financeTransaction.delete({ where: { id } });

    await this.audit(
      userId,
      'FINANCE_DELETE',
      `Hapus ${trx.type} Rp ${Number(trx.amount)} | ${trx.category} | ${trx.description}`,
    );

    return { success: true, id };
  }

  // ---------------------------------------------------------------- summary

  async getSummary(q: SummaryQueryDto) {
    const includeOnline = q.includeOnline !== 'false';
    const where = this.buildWhere({ startDate: q.startDate, endDate: q.endDate });

    const rows = await this.prisma.financeTransaction.findMany({
      where,
      select: { type: true, category: true, amount: true, transactionDate: true },
    });

    const monthly = new Map<string, { income: number; expense: number }>();
    const incomeByCat = new Map<string, number>();
    const expenseByCat = new Map<string, number>();

    const addTo = (map: Map<string, number>, key: string, value: number) =>
      map.set(key, (map.get(key) || 0) + value);

    const bumpMonth = (month: string, key: 'income' | 'expense', value: number) => {
      const cur = monthly.get(month) || { income: 0, expense: 0 };
      cur[key] += value;
      monthly.set(month, cur);
    };

    let manualIncome = 0;
    let totalExpense = 0;

    for (const r of rows) {
      const amount = Number(r.amount);
      const month = r.transactionDate.toISOString().slice(0, 7);

      if (r.type === TransactionType.INCOME) {
        manualIncome += amount;
        addTo(incomeByCat, r.category, amount);
        bumpMonth(month, 'income', amount);
      } else {
        totalExpense += amount;
        addTo(expenseByCat, r.category, amount);
        bumpMonth(month, 'expense', amount);
      }
    }

    // Pendapatan otomatis dari pesanan toko online
    let onlineRevenue = 0;
    if (includeOnline) {
      const createdAt: Prisma.DateTimeFilter = {};
      if (q.startDate) createdAt.gte = new Date(`${q.startDate.slice(0, 10)}T00:00:00+07:00`);
      if (q.endDate) createdAt.lte = new Date(`${q.endDate.slice(0, 10)}T23:59:59.999+07:00`);

      const orders = await this.prisma.order.findMany({
        where: {
          status: { in: REVENUE_STATUSES },
          ...(q.startDate || q.endDate ? { createdAt } : {}),
        },
        select: { totalAmount: true, createdAt: true },
      });

      for (const o of orders) {
        const amount = Number(o.totalAmount);
        onlineRevenue += amount;
        const month = new Date(o.createdAt.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 7);
        bumpMonth(month, 'income', amount);
      }

      if (onlineRevenue > 0) addTo(incomeByCat, ONLINE_CATEGORY_LABEL, onlineRevenue);
    }

    const toSortedList = (map: Map<string, number>) =>
      Array.from(map.entries())
        .map(([category, total]) => ({ category, total }))
        .sort((a, b) => b.total - a.total);

    const totalIncome = manualIncome + onlineRevenue;

    return {
      range: { startDate: q.startDate || null, endDate: q.endDate || null },
      includeOnline,
      manualIncome,
      onlineRevenue,
      totalIncome,
      totalExpense,
      netProfit: totalIncome - totalExpense,
      transactionCount: rows.length,
      incomeByCategory: toSortedList(incomeByCat),
      expenseByCategory: toSortedList(expenseByCat),
      monthly: Array.from(monthly.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, v]) => ({
          month,
          income: v.income,
          expense: v.expense,
          net: v.income - v.expense,
        })),
    };
  }
}