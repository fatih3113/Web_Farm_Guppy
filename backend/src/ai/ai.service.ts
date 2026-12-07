import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { $Enums } from '@prisma/client';
import axios from 'axios';
import * as FormData from 'form-data';

/** Prisma HealthStatus enum alias */
type HealthStatus = $Enums.HealthStatus;
const HS = $Enums.HealthStatus;

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';

  constructor(private prisma: PrismaService) {}

  async analyzeGuppyHealth(userId: string, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File gambar ikan wajib diupload');
    }

    try {
      const formData = new FormData();
      formData.append('file', file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });

      const response = await axios.post(`${this.aiServiceUrl}/predict`, formData, {
        headers: {
          ...formData.getHeaders(),
        },
        timeout: 15000,
      });

      const aiResult = response.data;

      // Handle unconfigured or real model inference
      let predictedClass: HealthStatus = HS.UNCERTAIN;
      let confidenceScore = 0.0;
      let detectedSymptoms = 'Belum ada model aktif yang terhubung.';
      let recommendations = 'Ambil foto ikan dengan pencahayaan jelas untuk analisis visual.';
      let isRealInference = false;

      if (aiResult.status === 'SUCCESS') {
        predictedClass = aiResult.predicted_class as HealthStatus;
        confidenceScore = aiResult.confidence_score;
        detectedSymptoms = aiResult.detected_symptoms;
        recommendations = aiResult.recommendations;
        isRealInference = true;
      } else if (aiResult.status === 'MODEL_UNCONFIGURED') {
        detectedSymptoms = aiResult.message;
        recommendations = 'Menunggu administrator mengunggah model terlatih .pth ke AI Service.';
      }

      // Save analysis record in database
      const record = await this.prisma.aiAnalysis.create({
        data: {
          userId,
          imageUrl: `/uploads/health/${file.originalname}`,
          predictedClass,
          confidenceScore,
          detectedSymptoms,
          recommendations,
          modelVersion: aiResult.model_version || 'guppy-cv-v1.0',
          isRealInference,
        },
      });

      return {
        id: record.id,
        imageUrl: record.imageUrl,
        status: aiResult.status,
        predictedClass: record.predictedClass,
        confidenceScore: Number(record.confidenceScore),
        detectedSymptoms: record.detectedSymptoms,
        recommendations: record.recommendations,
        modelVersion: record.modelVersion,
        isRealInference: record.isRealInference,
        createdAt: record.createdAt,
        disclaimer:
          'Pemeriksaan visual AI merupakan penapisan awal (preliminary screening) dan bukan diagnosa veteriner definitif.',
      };
    } catch (err: any) {
      this.logger.error(`Failed to connect to FastAPI AI service: ${err.message}`);
      return {
        status: 'AI_SERVICE_OFFLINE',
        isRealInference: false,
        message: 'Layanan AI Service FastAPI sedang offline atau tidak dapat dijangkau.',
        recommendations: 'Pastikan microservice python di port 8000 berjalan.',
      };
    }
  }

  async getCustomerHistory(userId: string) {
    return this.prisma.aiAnalysis.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAdminStats() {
    const totalAnalyses = await this.prisma.aiAnalysis.count();
    const classCounts = await this.prisma.aiAnalysis.groupBy({
      by: ['predictedClass'],
      _count: { id: true },
    });

    return {
      totalAnalyses,
      classBreakdown: classCounts.map((c) => ({
        class: c.predictedClass,
        count: c._count.id,
      })),
    };
  }

  async countFish(file: Express.Multer.File, sensitivity = 'medium') {
    if (!file) {
      throw new BadRequestException('File gambar ikan wajib diupload');
    }

    const allowedSensitivity = ['low', 'medium', 'high'].includes(sensitivity)
      ? sensitivity
      : 'medium';

    try {
      const formData = new FormData();
      formData.append('file', file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });

      const response = await axios.post(
        `${this.aiServiceUrl}/count-fish?sensitivity=${allowedSensitivity}`,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
          },
          timeout: 20000,
        },
      );

      return response.data;
    } catch (err: any) {
      this.logger.error(`Failed to connect to FastAPI Fish Counter: ${err.message}`);
      return {
        status: 'AI_SERVICE_OFFLINE',
        fish_count: 0,
        message: 'Layanan AI Service FastAPI sedang offline atau tidak dapat dijangkau.',
      };
    }
  }
}
