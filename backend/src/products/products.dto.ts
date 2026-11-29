import { IsNotEmpty, IsString, IsNumber, Min, IsOptional, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @IsNotEmpty({ message: 'Kategori produk wajib dipilih' })
  @IsString()
  categoryId: string;

  @IsNotEmpty({ message: 'Nama ikan wajib diisi' })
  @IsString()
  name: string;

  @IsNotEmpty({ message: 'Strain Guppy wajib diisi' })
  @IsString()
  strain: string;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @IsString()
  age?: string;

  @IsOptional()
  @IsString()
  condition?: string;

  @Type(() => Number)
  @IsNumber({}, { message: 'Harga harus berupa angka' })
  @Min(1000, { message: 'Harga minimal Rp 1.000' })
  price: number;

  @Type(() => Number)
  @IsNumber({}, { message: 'Stok harus berupa angka' })
  @Min(0, { message: 'Stok minimal 0' })
  stock: number;

  @IsNotEmpty({ message: 'Deskripsi produk wajib diisi' })
  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  careInfo?: string;

  @IsOptional()
  @IsString()
  shippingInfo?: string;

  @IsOptional()
  @IsBoolean()
  isUniqueIndividual?: boolean;

  @IsOptional()
  images?: string[];
}

export class QueryProductDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsString()
  strain?: string;

  @IsOptional()
  @Type(() => Number)
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  maxPrice?: number;

  @IsOptional()
  @IsString()
  sortBy?: 'newest' | 'price_asc' | 'price_desc';

  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  limit?: number = 12;
}
