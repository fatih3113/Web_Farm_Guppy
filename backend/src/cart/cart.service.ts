import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddToCartDto, UpdateCartItemDto } from './cart.dto';

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  async getCart(userId: string) {
    let cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: { where: { isPrimary: true } },
              },
            },
          },
        },
      },
    });

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: {
              product: {
                include: { images: true },
              },
            },
          },
        },
      });
    }

    // Calculate subtotal
    const subtotal = cart.items.reduce((sum, item) => {
      return sum + Number(item.product.price) * item.quantity;
    }, 0);

    return {
      id: cart.id,
      items: cart.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        name: item.product.name,
        strain: item.product.strain,
        gender: item.product.gender,
        price: Number(item.product.price),
        stock: item.product.stock,
        isUniqueIndividual: item.product.isUniqueIndividual,
        quantity: item.quantity,
        itemSubtotal: Number(item.product.price) * item.quantity,
        image: item.product.images[0]?.imageUrl || null,
      })),
      totalQuantity: cart.items.reduce((cnt, item) => cnt + item.quantity, 0),
      subtotal,
    };
  }

  async addItem(userId: string, dto: AddToCartDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });

    if (!product || !product.isActive) {
      throw new NotFoundException('Ikan tidak ditemukan atau sudah tidak tersedia');
    }

    if (product.stock < dto.quantity) {
      throw new BadRequestException(`Stok ikan tidak mencukupi (Tersedia: ${product.stock})`);
    }

    // Ensure cart exists
    let cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (!cart) {
      cart = await this.prisma.cart.create({ data: { userId } });
    }

    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId: dto.productId,
        },
      },
    });

    if (existingItem) {
      const newQty = existingItem.quantity + dto.quantity;
      if (product.isUniqueIndividual && newQty > 1) {
        throw new BadRequestException('Ikan ini adalah individu unik dan hanya tersedia 1 ekor');
      }
      if (newQty > product.stock) {
        throw new BadRequestException(`Stok maksimum hanya ${product.stock}`);
      }

      await this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQty },
      });
    } else {
      await this.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: dto.productId,
          quantity: dto.quantity,
        },
      });
    }

    return this.getCart(userId);
  }

  async updateItemQuantity(userId: string, itemId: string, dto: UpdateCartItemDto) {
    const item = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: {
        cart: true,
        product: true,
      },
    });

    if (!item || item.cart.userId !== userId) {
      throw new NotFoundException('Item keranjang tidak ditemukan');
    }

    if (dto.quantity > item.product.stock) {
      throw new BadRequestException(`Stok hanya tersisa ${item.product.stock}`);
    }

    if (item.product.isUniqueIndividual && dto.quantity > 1) {
      throw new BadRequestException('Ikan individu unik hanya dapat dipesan sebanyak 1 ekor');
    }

    await this.prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity: dto.quantity },
    });

    return this.getCart(userId);
  }

  async removeItem(userId: string, itemId: string) {
    const item = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });

    if (!item || item.cart.userId !== userId) {
      throw new NotFoundException('Item keranjang tidak ditemukan');
    }

    await this.prisma.cartItem.delete({
      where: { id: itemId },
    });

    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
  }
}
