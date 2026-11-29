import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ShippingService } from '../shipping/shipping.service';
import { CheckoutDto, UpdateOrderStatusDto } from './orders.dto';
import { OrderStatus, PaymentStatus } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private shippingService: ShippingService,
  ) {}

  async checkout(userId: string, dto: CheckoutDto) {
    // 1. Fetch user's cart
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Keranjang belanja kosong. Tambahkan ikan terlebih dahulu.');
    }

    // 2. Validate live fish destination transit
    const shippingValidation = await this.shippingService.validateDestination({
      province: dto.address.province,
      city: dto.address.city,
    });

    if (!shippingValidation.isAllowed) {
      throw new BadRequestException(
        `Pengiriman Ikan Hidup Ditolak: ${shippingValidation.reason}`,
      );
    }

    const shippingCost = shippingValidation.baseCost;
    const packingFee = 15000; // Special insulated packaging for live fish

    // 3. Perform atomic transaction: validate stock, reserve, calculate totals, create order snapshot
    const result = await this.prisma.$transaction(async (tx) => {
      let subtotal = 0;

      // Verify stock & individual unique constraints
      for (const item of cart.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product || !product.isActive) {
          throw new BadRequestException(`Ikan '${item.product.name}' sudah tidak aktif.`);
        }

        if (product.stock < item.quantity) {
          throw new BadRequestException(
            `Stok untuk ikan '${product.name}' tidak mencukupi (Tersisa: ${product.stock}, diminta: ${item.quantity}).`,
          );
        }

        if (product.isUniqueIndividual && item.quantity > 1) {
          throw new BadRequestException(
            `Ikan '${product.name}' adalah spesimen individual unik dan hanya dapat dibeli 1 ekor.`,
          );
        }

        subtotal += Number(product.price) * item.quantity;
      }

      const totalAmount = subtotal + shippingCost + packingFee;

      // Create Address record
      const address = await tx.address.create({
        data: {
          userId,
          recipientName: dto.address.recipientName,
          phone: dto.address.phone,
          province: dto.address.province,
          city: dto.address.city,
          district: dto.address.district,
          subDistrict: dto.address.subDistrict,
          postalCode: dto.address.postalCode,
          fullAddress: dto.address.fullAddress,
          notes: dto.address.notes,
        },
      });

      // Generate Order Number
      const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `GPY-${datePart}-${randomSuffix}`;

      // Reserve stock by decreasing available stock
      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        await tx.inventoryMovement.create({
          data: {
            productId: item.productId,
            changeType: 'ORDER_RESERVE',
            quantity: -item.quantity,
            note: `Reservasi Pesanan #${orderNumber}`,
          },
        });
      }

      // Create Order with exact snapshot prices
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId,
          addressId: address.id,
          status: OrderStatus.PENDING_PAYMENT,
          subtotal,
          shippingCost,
          packingFee,
          totalAmount,
          customerNotes: dto.customerNotes || null,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour stock hold window
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              productName: item.product.name,
              strain: item.product.strain,
              price: item.product.price,
              quantity: item.quantity,
              subtotal: Number(item.product.price) * item.quantity,
            })),
          },
        },
      });

      // Create Shipment entry
      await tx.shipment.create({
        data: {
          orderId: order.id,
          shippingMethodId: dto.shippingMethodId,
          oxygenPackVerified: false,
        },
      });

      // Empty customer cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return order;
    });

    return this.findOne(result.id, userId);
  }

  async findOne(orderId: string, userId?: string, isAdmin = false) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        address: true,
        items: {
          include: {
            product: {
              include: { images: { where: { isPrimary: true } } },
            },
          },
        },
        payment: true,
        shipment: {
          include: { shippingMethod: true },
        },
        user: {
          select: { id: true, fullName: true, email: true, phoneNumber: true },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Pesanan tidak ditemukan');
    }

    if (!isAdmin && userId && order.userId !== userId) {
      throw new BadRequestException('Akses ditolak: Anda tidak memiliki akses ke pesanan ini');
    }

    return order;
  }

  async getCustomerOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: true,
        payment: true,
        shipment: { include: { shippingMethod: true } },
      },
    });
  }

  async getAllOrders(status?: OrderStatus) {
    const where: any = {};
    if (status) where.status = status;

    return this.prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        address: true,
        items: true,
        payment: true,
        shipment: { include: { shippingMethod: true } },
        user: { select: { fullName: true, email: true, phoneNumber: true } },
      },
    });
  }

  async updateStatus(orderId: string, dto: UpdateOrderStatusDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { shipment: true },
    });

    if (!order) {
      throw new NotFoundException('Pesanan tidak ditemukan');
    }

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: dto.status as OrderStatus,
      },
    });

    if (dto.trackingNumber && order.shipment) {
      await this.prisma.shipment.update({
        where: { id: order.shipment.id },
        data: {
          trackingNumber: dto.trackingNumber,
          shippedAt: new Date(),
          oxygenPackVerified: true,
        },
      });
    }

    return updated;
  }
}
