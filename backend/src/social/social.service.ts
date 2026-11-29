import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSocialPostDto, GenerateMarketingCaptionDto } from './social.dto';
import { PostStatus, SocialPlatform } from '@prisma/client';

@Injectable()
export class SocialService {
  private readonly logger = new Logger(SocialService.name);

  constructor(private prisma: PrismaService) {}

  async generateAiCaption(dto: GenerateMarketingCaptionDto) {
    const { strainOrTopic, tone = 'promo_exclusive', targetAudience = 'hobbyist', keyPoints } = dto;

    // Structured Guppy Marketing Copywriting rules based on genuine genetics and care knowledge
    const captions: Record<string, { caption: string; hashtags: string }> = {
      promo_exclusive: {
        caption: `✨ [EXCLUSIVE STOCK RELEASE] — ${strainOrTopic}\n\nBagi Anda pecinta dan peternak ikan Guppy berkualitas tinggi, kami membuka batch terbaru untuk strain ${strainOrTopic}. Ikan dirawat di fasilitas karantina steril kami dengan parameter air stabil (pH 7.2 - 7.5) dan pakan hidup kaya nutrisi.\n\n${keyPoints ? `Keunggulan spesimen: ${keyPoints}\n\n` : ''}📦 Setiap pesanan dikemas dengan box styrofoam tebal berlapis dan oksigen medis murni 100% serta jaminan Garansi Hidup (DOA Guarantee).\n\nKunjungi website kami di GuppyHub untuk melihat stok dan checkout langsung!`,
        hashtags: '#GuppyHub #GuppyIndonesia #GuppyFarm #PureStrainGuppy #IkanHias #AquascapeIndonesia #LiveFishTransit',
      },
      educational: {
        caption: `📚 [GUPPY CARE & GENETICS] — Mengenal Lebih Dekat ${strainOrTopic}\n\nMerawat ikan Guppy galur murni membutuhkan perhatian khusus pada stabilitas air dan pencegahan infeksi sirip. Pastikan rutin melakukan water change 25% setiap minggu dan amati bentuk sirip ekor secara berkala.\n\n${keyPoints ? `Tips khusus: ${keyPoints}\n\n` : ''}🔍 Gunakan fitur AI Health Detection di platform GuppyHub untuk memeriksa kondisi visual ikan Anda bila muncul gejala Fin Rot atau White Spot.\n\nBagikan pengalaman breeding Anda di kolom komentar!`,
        hashtags: '#GuppyCare #TipsIkanGuppy #EdukasiAquarium #GuppyHub #FishHealth #AquaristLife',
      },
      contest_breeder: {
        caption: `🏆 [SHOW & CONTEST LINE] — Calon Indukan Berkualitas: ${strainOrTopic}\n\nPilihan tepat bagi breeder yang mengutamakan postur dorsal menjulang, bukaan ekor delta simetris, dan ketajaman corak yang stabil dari garis keturunan murni.\n\n${keyPoints ? `Catatan genetika: ${keyPoints}\n\n` : ''}Tersedia dalam format pair maupun trio. Stok sangat terbatas demi menjaga kualitas seleksi farm.\n\nCek ketersediaan resminya di GuppyHub sekarang.`,
        hashtags: '#GuppyBreeder #ShowGuppy #ContestGrade #GuppyHub #GenetikaGuppy #Aquascaping',
      },
    };

    const selected = captions[tone] || captions.promo_exclusive;

    return {
      topic: strainOrTopic,
      tone,
      targetAudience,
      generatedCaption: selected.caption,
      suggestedHashtags: selected.hashtags,
      disclaimer: 'Admin dapat meninjau dan mengedit teks sebelum dijadwalkan ke media sosial.',
    };
  }

  async createPost(userId: string, dto: CreateSocialPostDto) {
    const status = dto.scheduledTime ? PostStatus.SCHEDULED : PostStatus.DRAFT;

    const post = await this.prisma.socialPost.create({
      data: {
        authorId: userId,
        platform: dto.platform,
        caption: dto.caption,
        hashtags: dto.hashtags || null,
        mediaUrl: dto.mediaUrl || null,
        status,
        scheduledTime: dto.scheduledTime ? new Date(dto.scheduledTime) : null,
      },
    });

    await this.prisma.socialPostLog.create({
      data: {
        postId: post.id,
        status,
        message: dto.scheduledTime
          ? `Konten dijadwalkan untuk dipublikasikan pada ${new Date(dto.scheduledTime).toLocaleString('id-ID')}`
          : 'Draft konten pemasaran berhasil dibuat.',
      },
    });

    return post;
  }

  async getAllPosts() {
    return this.prisma.socialPost.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { fullName: true, email: true } },
        logs: { orderBy: { createdAt: 'desc' } },
      },
    });
  }

  async getMarketingAnalytics() {
    const totalPosts = await this.prisma.socialPost.count();
    const scheduledPosts = await this.prisma.socialPost.count({ where: { status: PostStatus.SCHEDULED } });
    const publishedPosts = await this.prisma.socialPost.count({ where: { status: PostStatus.PUBLISHED } });
    const draftPosts = await this.prisma.socialPost.count({ where: { status: PostStatus.DRAFT } });

    const platformBreakdown = await this.prisma.socialPost.groupBy({
      by: ['platform'],
      _count: { id: true },
    });

    return {
      totalPosts,
      scheduledPosts,
      publishedPosts,
      draftPosts,
      platformBreakdown: platformBreakdown.map((p) => ({
        platform: p.platform,
        count: p._count.id,
      })),
    };
  }

  async cancelSchedule(postId: string) {
    const post = await this.prisma.socialPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Konten tidak ditemukan');

    const updated = await this.prisma.socialPost.update({
      where: { id: postId },
      data: { status: PostStatus.CANCELLED },
    });

    await this.prisma.socialPostLog.create({
      data: {
        postId,
        status: PostStatus.CANCELLED,
        message: 'Jadwal publikasi dibatalkan oleh Admin.',
      },
    });

    return updated;
  }
}
