import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Database connected successfully via Prisma');
    } catch (err: any) {
      this.logger.warn(
        `Belum dapat terhubung ke PostgreSQL: ${err.message}. Pastikan service PostgreSQL (localhost:5432) telah menyala atau jalankan via docker-compose up.`,
      );
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
