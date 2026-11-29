import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CheckShippingZoneDto, CreateShippingZoneDto } from './shipping.dto';

@Injectable()
export class ShippingService {
  constructor(private prisma: PrismaService) {}

  async getShippingMethods() {
    return this.prisma.shippingMethod.findMany({
      where: { isActive: true },
    });
  }

  async getAllZones() {
    return this.prisma.shippingZone.findMany({
      orderBy: [{ province: 'asc' }, { city: 'asc' }],
    });
  }

  async validateDestination(dto: CheckShippingZoneDto) {
    const zone = await this.prisma.shippingZone.findFirst({
      where: {
        province: { equals: dto.province, mode: 'insensitive' },
        city: { equals: dto.city, mode: 'insensitive' },
      },
    });

    if (!zone) {
      // Default live fish shipping rule: If zone is not explicitly verified for live transit, disallow checkout
      return {
        isAllowed: false,
        province: dto.province,
        city: dto.city,
        reason:
          'Wilayah ini belum terjangkau rute pengiriman ekspres ikan hidup dengan jaminan garansi hidup (Dead on Arrival Guarantee). Hubungi Admin untuk opsi cargo khusus.',
        baseCost: 0,
        estimatedDays: null,
      };
    }

    if (!zone.isAllowed) {
      return {
        isAllowed: false,
        province: zone.province,
        city: zone.city,
        reason:
          'Rute pengiriman ikan hidup ke wilayah ini sedang ditutup sementara demi keselamatan ikan (waktu tempuh melebihi batas toleransi oksigen).',
        baseCost: Number(zone.baseCost),
        estimatedDays: null,
      };
    }

    return {
      isAllowed: true,
      province: zone.province,
      city: zone.city,
      baseCost: Number(zone.baseCost),
      packingFee: 15000, // Standard Styrofoam Box + Oxygen Bagging + Heat/Cool Pack
      estimatedDays: `${zone.minDays}-${zone.maxDays} Hari (Next Day Express)`,
      guaranteeNote:
        zone.guaranteeNote ||
        'Garansi 100% Ikan Hidup sampai tujuan dengan bukti video unboxing tanpa jeda dalam waktu 2 jam setelah paket diterima.',
    };
  }

  async createOrUpdateZone(dto: CreateShippingZoneDto) {
    return this.prisma.shippingZone.upsert({
      where: {
        province_city: {
          province: dto.province,
          city: dto.city,
        },
      },
      create: {
        province: dto.province,
        city: dto.city,
        isAllowed: dto.isAllowed,
        baseCost: dto.baseCost,
        minDays: dto.minDays,
        maxDays: dto.maxDays,
        guaranteeNote: dto.guaranteeNote,
      },
      update: {
        isAllowed: dto.isAllowed,
        baseCost: dto.baseCost,
        minDays: dto.minDays,
        maxDays: dto.maxDays,
        guaranteeNote: dto.guaranteeNote,
      },
    });
  }
}
