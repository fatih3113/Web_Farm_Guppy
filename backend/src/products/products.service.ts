import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, QueryProductDto } from './products.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryProductDto) {
    const {
      search,
      categoryId,
      strain,
      minPrice,
      maxPrice,
      sortBy = 'newest',
      page = 1,
      limit = 12,
    } = query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const where: any = {
      isActive: true,
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { strain: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (strain) {
      where.strain = { contains: strain, mode: 'insensitive' };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = Number(minPrice);
      if (maxPrice !== undefined) where.price.lte = Number(maxPrice);
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'price_asc') orderBy = { price: 'asc' };
    if (sortBy === 'price_desc') orderBy = { price: 'desc' };

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy,
        skip,
        take,
        include: {
          category: true,
          images: {
            orderBy: { order: 'asc' },
          },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    };
  }

  async findBySlugOrId(identifier: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ id: identifier }, { slug: identifier }],
      },
      include: {
        category: true,
        images: { orderBy: { order: 'asc' } },
        reviews: {
          include: {
            user: { select: { fullName: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Ikan Guppy '${identifier}' tidak ditemukan.`);
    }

    // Related products in the same category
    const relatedProducts = await this.prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isActive: true,
      },
      take: 4,
      include: {
        category: true,
        images: true,
      },
    });

    return {
      ...product,
      relatedProducts,
    };
  }

  async create(dto: CreateProductDto) {
    const baseSlug = dto.name
      .toLowerCase()
      .replace(/[^\w ]+/g, '')
      .replace(/ +/g, '-');
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          categoryId: dto.categoryId,
          name: dto.name,
          slug,
          strain: dto.strain,
          gender: dto.gender,
          age: dto.age,
          condition: dto.condition || 'Healthy & Active Quarantine Cleared',
          price: dto.price,
          stock: dto.stock,
          description: dto.description,
          careInfo: dto.careInfo,
          shippingInfo: dto.shippingInfo,
          isUniqueIndividual: dto.isUniqueIndividual || false,
        },
      });

      if (dto.images && dto.images.length > 0) {
        await tx.productImage.createMany({
          data: dto.images.map((url, idx) => ({
            productId: product.id,
            imageUrl: url,
            isPrimary: idx === 0,
            order: idx,
          })),
        });
      }

      // Record initial inventory movement
      if (dto.stock > 0) {
        await tx.inventoryMovement.create({
          data: {
            productId: product.id,
            changeType: 'IN',
            quantity: dto.stock,
            note: 'Initial Stock Creation',
          },
        });
      }

      return product;
    });
  }

  async update(id: string, dto: Partial<CreateProductDto>) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Produk tidak ditemukan');
    }

    const { images, ...data } = dto;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.product.update({
        where: { id },
        data: {
          ...data,
        },
      });

      if (images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: images.map((url, idx) => ({
            productId: id,
            imageUrl: url,
            isPrimary: idx === 0,
            order: idx,
          })),
        });
      }

      return updated;
    });
  }

  async delete(id: string) {
    return this.prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
