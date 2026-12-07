import { PartialType } from '@nestjs/swagger';
import { TransactionType } from '@prisma/client';
import {
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateTransactionDto {
  @IsNotEmpty({ message: 'Jenis transaksi wajib dipilih' })
  @IsEnum(TransactionType, { message: 'Jenis transaksi harus INCOME atau EXPENSE' })
  type: TransactionType;

  @IsNotEmpty({ message: 'Kategori wajib diisi' })
  @IsString()
  @MaxLength(60, { message: 'Kategori maksimal 60 karakter' })
  category: string;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Jumlah harus berupa angka' })
  @Min(1, { message: 'Jumlah minimal 1' })
  @Max(999999999999, { message: 'Jumlah terlalu besar' })
  amount: number;

  @IsNotEmpty({ message: 'Keterangan wajib diisi' })
  @IsString()
  @MaxLength(200, { message: 'Keterangan maksimal 200 karakter' })
  description: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000, { message: 'Catatan maksimal 1000 karakter' })
  note?: string;

  @IsNotEmpty({ message: 'Tanggal transaksi wajib diisi' })
  @IsDateString({}, { message: 'Format tanggal harus YYYY-MM-DD' })
  transactionDate: string;
}

export class UpdateTransactionDto extends PartialType(CreateTransactionDto) {}

export class QueryTransactionsDto {
  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;
}

export class SummaryQueryDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  // Dikirim sebagai string 'true' / 'false' (hindari konversi Boolean("false") === true)
  @IsOptional()
  @IsIn(['true', 'false'])
  includeOnline?: string;
}