import { IsNotEmpty, IsString, IsBoolean, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CheckShippingZoneDto {
  @IsNotEmpty({ message: 'Provinsi wajib diisi' })
  @IsString()
  province: string;

  @IsNotEmpty({ message: 'Kabupaten/Kota wajib diisi' })
  @IsString()
  city: string;
}

export class CreateShippingZoneDto extends CheckShippingZoneDto {
  @IsBoolean()
  isAllowed: boolean = true;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  baseCost: number;

  @IsNumber()
  minDays: number = 1;

  @IsNumber()
  maxDays: number = 2;

  @IsString()
  guaranteeNote?: string;
}
