import { IsNotEmpty, IsString, IsEnum, IsOptional, IsDateString } from 'class-validator';
import { SocialPlatform } from '@prisma/client';

export class CreateSocialPostDto {
  @IsNotEmpty({ message: 'Platform wajib dipilih' })
  @IsEnum(SocialPlatform, { message: 'Platform harus INSTAGRAM, FACEBOOK, atau TIKTOK' })
  platform: SocialPlatform;

  @IsNotEmpty({ message: 'Caption postingan wajib diisi' })
  @IsString()
  caption: string;

  @IsOptional()
  @IsString()
  hashtags?: string;

  @IsOptional()
  @IsString()
  mediaUrl?: string;

  @IsOptional()
  @IsDateString()
  scheduledTime?: string;
}

export class GenerateMarketingCaptionDto {
  @IsNotEmpty({ message: 'Nama produk atau tema ikan Guppy wajib diisi' })
  @IsString()
  strainOrTopic: string;

  @IsOptional()
  @IsString()
  targetAudience?: 'hobbyist' | 'contest_breeder' | 'beginner';

  @IsOptional()
  @IsString()
  tone?: 'professional' | 'passionate' | 'educational' | 'promo_exclusive';

  @IsOptional()
  @IsString()
  keyPoints?: string;
}
