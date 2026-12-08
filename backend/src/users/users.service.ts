import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        phoneNumber: true,
        role: true,
        createdAt: true,
      },
    });
    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan.');
    }
    return user;
  }

  async updateProfile(
    userId: string,
    dto: { fullName?: string; phoneNumber?: string },
  ) {
    // Only allow safe profile fields — never allow role escalation
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.fullName !== undefined ? { fullName: dto.fullName } : {}),
        ...(dto.phoneNumber !== undefined ? { phoneNumber: dto.phoneNumber } : {}),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phoneNumber: true,
        role: true,
      },
    });
  }

  async getAddresses(userId: string) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async createAddress(
    userId: string,
    dto: {
      recipientName: string;
      phone: string;
      province: string;
      city: string;
      district: string;
      subDistrict: string;
      postalCode: string;
      fullAddress: string;
      notes?: string;
      isDefault?: boolean;
    },
  ) {
    if (dto.isDefault) {
      await this.prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    return this.prisma.address.create({
      data: {
        userId,
        recipientName: dto.recipientName,
        phone: dto.phone,
        province: dto.province,
        city: dto.city,
        district: dto.district,
        subDistrict: dto.subDistrict,
        postalCode: dto.postalCode,
        fullAddress: dto.fullAddress,
        notes: dto.notes,
        isDefault: Boolean(dto.isDefault),
      },
    });
  }

  async deleteAddress(userId: string, addressId: string) {
    const address = await this.prisma.address.findFirst({
      where: { id: addressId, userId },
    });
    if (!address) {
      throw new NotFoundException('Alamat tidak ditemukan.');
    }
    return this.prisma.address.delete({ where: { id: addressId } });
  }
}
