import { IsNotEmpty, IsString, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CheckoutAddressDto {
  @IsNotEmpty({ message: 'Nama penerima wajib diisi' })
  @IsString()
  recipientName: string;

  @IsNotEmpty({ message: 'Nomor WhatsApp wajib diisi' })
  @IsString()
  phone: string;

  @IsNotEmpty({ message: 'Provinsi wajib diisi' })
  @IsString()
  province: string;

  @IsNotEmpty({ message: 'Kabupaten/Kota wajib diisi' })
  @IsString()
  city: string;

  @IsNotEmpty({ message: 'Kecamatan wajib diisi' })
  @IsString()
  district: string;

  @IsNotEmpty({ message: 'Desa/Kelurahan wajib diisi' })
  @IsString()
  subDistrict: string;

  @IsNotEmpty({ message: 'Kode pos wajib diisi' })
  @IsString()
  postalCode: string;

  @IsNotEmpty({ message: 'Alamat lengkap wajib diisi' })
  @IsString()
  fullAddress: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CheckoutDto {
  @ValidateNested()
  @Type(() => CheckoutAddressDto)
  address: CheckoutAddressDto;

  @IsNotEmpty({ message: 'Metode pengiriman wajib dipilih' })
  @IsString()
  shippingMethodId: string;

  @IsOptional()
  @IsString()
  customerNotes?: string;
}

export class UpdateOrderStatusDto {
  @IsNotEmpty()
  status: string;

  @IsOptional()
  trackingNumber?: string;
}
