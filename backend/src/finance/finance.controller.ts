import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import {
  CreateTransactionDto,
  QueryTransactionsDto,
  SummaryQueryDto,
  UpdateTransactionDto,
} from './finance.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles, Role } from '../common/roles.decorator';

@ApiTags('finance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('finance')
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Ringkasan pemasukan, pengeluaran, dan laba (Admin only)' })
  async getSummary(@Query() query: SummaryQueryDto) {
    return this.financeService.getSummary(query);
  }

  @Get('transactions/export')
  @ApiOperation({ summary: 'Ambil semua transaksi sesuai filter tanpa paginasi untuk ekspor (Admin only)' })
  async exportTransactions(@Query() query: QueryTransactionsDto) {
    return this.financeService.findAllForExport(query);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Daftar transaksi keuangan dengan filter dan paginasi (Admin only)' })
  async getTransactions(@Query() query: QueryTransactionsDto) {
    return this.financeService.findAll(query);
  }

  @Post('transactions')
  @ApiOperation({ summary: 'Catat pemasukan atau pengeluaran baru (Admin only)' })
  async create(@Request() req: any, @Body() dto: CreateTransactionDto) {
    return this.financeService.create(req.user.id, dto);
  }

  @Patch('transactions/:id')
  @ApiOperation({ summary: 'Ubah transaksi keuangan (Admin only)' })
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateTransactionDto,
  ) {
    return this.financeService.update(req.user.id, id, dto);
  }

  @Delete('transactions/:id')
  @ApiOperation({ summary: 'Hapus transaksi keuangan (Admin only)' })
  async remove(@Request() req: any, @Param('id') id: string) {
    return this.financeService.remove(req.user.id, id);
  }
}