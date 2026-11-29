import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { PaymentStatus, OrderStatus } from '@prisma/client';
import * as crypto from 'crypto';
import axios from 'axios';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly serverKey = process.env.MIDTRANS_SERVER_KEY || 'SB-Mid-server-MOCK-SANDBOX-KEY';
  private readonly isProduction = process.env.MIDTRANS_IS_PRODUCTION === 'true';

  constructor(
    private prisma: PrismaService,
    private whatsappService: WhatsappService,
  ) {}

  async createSnapTransaction(orderId: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        user: true,
        address: true,
        payment: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Pesanan tidak ditemukan');
    }

    if (order.userId !== userId) {
      throw new BadRequestException('Akses ditolak ke transaksi pesanan ini');
    }

    if (order.status === OrderStatus.PAID) {
      throw new BadRequestException('Pesanan ini sudah lunas');
    }

    // Check if valid payment token exists
    if (order.payment?.snapToken) {
      return {
        snapToken: order.payment.snapToken,
        snapUrl: order.payment.snapUrl,
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
      };
    }

    const midtransOrderId = `${order.orderNumber}-${Date.now()}`;
    const grossAmount = Math.round(Number(order.totalAmount));

    const payload = {
      transaction_details: {
        order_id: midtransOrderId,
        gross_amount: grossAmount,
      },
      customer_details: {
        first_name: order.address.recipientName,
        email: order.user.email,
        phone: order.address.phone,
        billing_address: {
          first_name: order.address.recipientName,
          phone: order.address.phone,
          address: order.address.fullAddress,
          city: order.address.city,
          postal_code: order.address.postalCode,
        },
        shipping_address: {
          first_name: order.address.recipientName,
          phone: order.address.phone,
          address: order.address.fullAddress,
          city: order.address.city,
          postal_code: order.address.postalCode,
        },
      },
      item_details: [
        ...order.items.map((i) => ({
          id: i.productId,
          price: Math.round(Number(i.price)),
          quantity: i.quantity,
          name: `${i.productName.substring(0, 45)}`,
        })),
        {
          id: 'SHIPPING-FEE',
          price: Math.round(Number(order.shippingCost)),
          quantity: 1,
          name: 'Ongkir Live Fish Express',
        },
        {
          id: 'PACKING-FEE',
          price: Math.round(Number(order.packingFee)),
          quantity: 1,
          name: 'Styrofoam Box + Oksigen',
        },
      ],
    };

    // If Server Key is default mockup, provide transparent sandbox mock token
    let snapToken = `SANDBOX-SNAP-${Buffer.from(midtransOrderId).toString('base64').substring(0, 24)}`;
    let snapUrl = `https://app.sandbox.midtrans.com/snap/v2/vtweb/${snapToken}`;

    if (this.serverKey && !this.serverKey.includes('YOUR_SANDBOX_KEY') && !this.serverKey.includes('MOCK')) {
      try {
        const authHeader = Buffer.from(`${this.serverKey}:`).toString('base64');
        const snapEndpoint = this.isProduction
          ? 'https://app.midtrans.com/snap/v1/transactions'
          : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

        const res = await axios.post(snapEndpoint, payload, {
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
        });

        snapToken = res.data.token;
        snapUrl = res.data.redirect_url;
      } catch (err: any) {
        this.logger.error(`Midtrans API call failed: ${err.response?.data?.error_messages || err.message}`);
      }
    }

    // Save payment record
    await this.prisma.payment.upsert({
      where: { orderId: order.id },
      create: {
        orderId: order.id,
        midtransOrderId,
        snapToken,
        snapUrl,
        amount: order.totalAmount,
        status: PaymentStatus.PENDING,
      },
      update: {
        midtransOrderId,
        snapToken,
        snapUrl,
      },
    });

    return {
      snapToken,
      snapUrl,
      orderNumber: order.orderNumber,
      amount: order.totalAmount,
    };
  }

  async handleWebhook(notification: any) {
    this.logger.log(`Midtrans webhook received for order_id: ${notification.order_id}`);

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
      payment_type,
    } = notification;

    // Verify signature key if real server key is set: SHA512(order_id + status_code + gross_amount + ServerKey)
    if (this.serverKey && !this.serverKey.includes('YOUR_SANDBOX_KEY') && !this.serverKey.includes('MOCK')) {
      const hash = crypto
        .createHash('sha512')
        .update(`${order_id}${status_code}${gross_amount}${this.serverKey}`)
        .digest('hex');

      if (hash !== signature_key) {
        this.logger.warn(`Midtrans webhook signature mismatch! Received: ${signature_key}, Expected: ${hash}`);
        throw new BadRequestException('Invalid signature key');
      }
    }

    const payment = await this.prisma.payment.findUnique({
      where: { midtransOrderId: order_id },
      include: {
        order: {
          include: {
            items: true,
            address: true,
            user: true,
          },
        },
      },
    });

    if (!payment) {
      this.logger.warn(`No payment record found for midtransOrderId: ${order_id}`);
      return { status: 'ignored', reason: 'order not found' };
    }

    // Check idempotency: If already marked as PAID, do not process again
    if (payment.status === PaymentStatus.PAID) {
      this.logger.log(`Idempotency check: Order ${payment.order.orderNumber} is already marked as PAID.`);
      return { status: 'already_paid' };
    }

    let isSuccess = false;

    if (transaction_status === 'capture') {
      if (fraud_status === 'accept') {
        isSuccess = true;
      }
    } else if (transaction_status === 'settlement') {
      isSuccess = true;
    }

    if (isSuccess) {
      await this.prisma.$transaction(async (tx) => {
        // Update payment status
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.PAID,
            paymentType: payment_type,
            paidAt: new Date(),
            payloadJson: JSON.stringify(notification),
          },
        });

        // Update order status to PAID
        await tx.order.update({
          where: { id: payment.orderId },
          data: {
            status: OrderStatus.PAID,
          },
        });
      });

      this.logger.log(`Order ${payment.order.orderNumber} successfully PAID.`);

      // Trigger WhatsApp notification to admin safely with idempotency
      await this.whatsappService.sendOrderPaidNotification(payment.order);

      return { status: 'success' };
    } else if (
      transaction_status === 'cancel' ||
      transaction_status === 'deny' ||
      transaction_status === 'expire'
    ) {
      await this.prisma.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: transaction_status === 'expire' ? PaymentStatus.EXPIRED : PaymentStatus.FAILED,
            payloadJson: JSON.stringify(notification),
          },
        });

        await tx.order.update({
          where: { id: payment.orderId },
          data: {
            status: OrderStatus.CANCELLED,
          },
        });

        // Return reserved fish stock back to inventory
        for (const item of payment.order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { increment: item.quantity },
            },
          });

          await tx.inventoryMovement.create({
            data: {
              productId: item.productId,
              changeType: 'ORDER_RELEASE',
              quantity: item.quantity,
              note: `Stock Release from Expired/Cancelled Order #${payment.order.orderNumber}`,
            },
          });
        }
      });

      return { status: 'cancelled_or_expired' };
    }

    return { status: 'pending' };
  }
}
