import { IsNotEmpty, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class AddToCartDto {
  @IsNotEmpty({ message: 'Product ID wajib disertakan' })
  productId: string;

  @Type(() => Number)
  @IsNumber()
  @Min(1, { message: 'Jumlah minimal 1' })
  quantity: number = 1;
}

export class UpdateCartItemDto {
  @Type(() => Number)
  @IsNumber()
  @Min(1, { message: 'Jumlah minimal 1' })
  quantity: number;
}
