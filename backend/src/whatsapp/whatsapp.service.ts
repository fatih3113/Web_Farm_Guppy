import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);
  private readonly apiUrl = process.env.WHATSAPP_API_URL || 'https://graph.facebook.com/v18.0';
  private readonly phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  private readonly accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  private readonly adminNumber = process.env.ADMIN_WHATSAPP_NUMBER || '6281234567890';

  async sendOrderPaidNotification(order: any) {
    const itemsList = order.items
      .map(
        (item: any, idx: number) =>
          `${idx + 1}. ${item.productName} (${item.strain}) x${item.quantity} = Rp ${Number(item.subtotal).toLocaleString('id-ID')}`,
      )
      .join('\n');

    const messageText = `
🐟 *PESANAN GUPPYHUB TERBAYAR!* 🐟
--------------------------------------
*No Pesanan:* ${order.orderNumber}
*Nama Pembeli:* ${order.user?.fullName || order.address?.recipientName}
*No. WhatsApp:* ${order.address?.phone}

📍 *Alamat Pengiriman Live Fish:*
${order.address?.recipientName}
${order.address?.fullAddress}
${order.address?.district}, ${order.address?.city}, ${order.address?.province} ${order.address?.postalCode}

📦 *Daftar Ikan:*
${itemsList}

💰 *Rincian Biaya:*
- Subtotal: Rp ${Number(order.subtotal).toLocaleString('id-ID')}
- Ongkir Live Fish: Rp ${Number(order.shippingCost).toLocaleString('id-ID')}
- Packing Khusus Oksigen: Rp ${Number(order.packingFee).toLocaleString('id-ID')}
*TOTAL: Rp ${Number(order.totalAmount).toLocaleString('id-ID')}*

*Status Pembayaran:* LUNAS / PAID (Tervalidasi Midtrans)
--------------------------------------
_Mohon persiapkan karantina & oksigen packing sebelum jadwal pengiriman._
    `.trim();

    // Check if real API token is configured
    if (!this.accessToken || this.accessToken.includes('permanent_access_token')) {
      this.logger.warn(
        `[WHATSAPP ADAPTER - DRY RUN MODE] WhatsApp Access Token belum dikonfigurasi. Pesan siap dikirimkan ke Admin (${this.adminNumber}):\n${messageText}`,
      );
      return {
        sent: false,
        mode: 'dry-run',
        message: 'Notification logged in dry-run mode (API credentials pending).',
      };
    }

    try {
      const url = `${this.apiUrl}/${this.phoneNumberId}/messages`;
      const response = await axios.post(
        url,
        {
          messaging_product: 'whatsapp',
          to: this.adminNumber,
          type: 'text',
          text: { body: messageText },
        },
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        },
      );

      this.logger.log(`WhatsApp Notification sent successfully. Message ID: ${response.data?.messages?.[0]?.id}`);
      return { sent: true, mode: 'live', data: response.data };
    } catch (err: any) {
      this.logger.error(
        `Gagal mengirim WhatsApp Business Cloud notification: ${err.response?.data?.error?.message || err.message}`,
      );
      return { sent: false, error: err.message };
    }
  }
}
