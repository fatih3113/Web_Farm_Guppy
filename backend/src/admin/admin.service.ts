import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardSummary() {
    const [
      totalRevenueRaw,
      totalOrders,
      pendingPaymentOrders,
      processingOrders,
      totalCustomers,
      activeProducts,
      totalStockRaw,
      recentOrders,
      bestSellingProducts,
    ] = await Promise.all([
      this.prisma.order.aggregate({
        where: { status: { in: [OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.COMPLETED] } },
        _sum: { totalAmount: true },
      }),
      this.prisma.order.count(),
      this.prisma.order.count({ where: { status: OrderStatus.PENDING_PAYMENT } }),
      this.prisma.order.count({ where: { status: OrderStatus.PROCESSING } }),
      this.prisma.user.count({ where: { role: 'CUSTOMER' } }),
      this.prisma.product.count({ where: { isActive: true } }),
      this.prisma.product.aggregate({
        where: { isActive: true },
        _sum: { stock: true },
      }),
      this.prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { fullName: true, email: true } },
          payment: true,
        },
      }),
      this.prisma.orderItem.groupBy({
        by: ['productName', 'strain'],
        _sum: { quantity: true, subtotal: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
    ]);

    return {
      revenue: Number(totalRevenueRaw._sum.totalAmount || 0),
      orders: {
        total: totalOrders,
        pendingPayment: pendingPaymentOrders,
        processing: processingOrders,
      },
      customers: totalCustomers,
      products: {
        activeCount: activeProducts,
        totalStock: totalStockRaw._sum.stock || 0,
      },
      recentOrders: recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.user.fullName,
        totalAmount: Number(o.totalAmount),
        status: o.status,
        paymentStatus: o.payment?.status || 'PENDING',
        createdAt: o.createdAt,
      })),
      bestSellers: bestSellingProducts.map((p) => ({
        name: p.productName,
        strain: p.strain,
        totalSold: p._sum.quantity || 0,
        totalSales: Number(p._sum.subtotal || 0),
      })),
    };
  }

  async getCustomersList() {
    return this.prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phoneNumber: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: { orders: true, reviews: true, aiAnalyses: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getReportsSales() {
    const orders = await this.prisma.order.findMany({
      where: {
        status: {
          in: [OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.COMPLETED],
        },
      },
      select: {
        totalAmount: true,
        subtotal: true,
        shippingCost: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    return {
      totalTransactions: orders.length,
      orders,
    };
  }
}
