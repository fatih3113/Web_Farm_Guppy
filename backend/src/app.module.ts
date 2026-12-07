import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
import { CartModule } from './cart/cart.module';
import { ShippingModule } from './shipping/shipping.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { AiModule } from './ai/ai.module';
import { SocialModule } from './social/social.module';
import { AdminModule } from './admin/admin.module';
import { FinanceModule } from './finance/finance.module';


@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    ProductsModule,
    CartModule,
    ShippingModule,
    OrdersModule,
    PaymentsModule,
    WhatsappModule,
    AiModule,
    SocialModule,
    AdminModule,
    FinanceModule,
  ],
})
export class AppModule {}