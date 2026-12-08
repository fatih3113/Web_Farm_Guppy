import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async findByProduct(productId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { productId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, fullName: true },
        },
      },
    });

    const total = reviews.length;
    const averageRating =
      total > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1))
        : 0;

    return {
      total,
      averageRating,
      items: reviews,
    };
  }

  async create(
    userId: string,
    dto: { productId: string; rating: number; comment?: string },
  ) {
    if (!dto.productId) {
      throw new BadRequestException('productId wajib diisi.');
    }
    const rating = Math.min(5, Math.max(1, Number(dto.rating || 5)));

    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });
    if (!product) {
      throw new NotFoundException('Produk ikan tidak ditemukan.');
    }

    return this.prisma.review.create({
      data: {
        userId,
        productId: dto.productId,
        rating,
        comment: dto.comment,
      },
      include: {
        user: { select: { id: true, fullName: true } },
      },
    });
  }
}
