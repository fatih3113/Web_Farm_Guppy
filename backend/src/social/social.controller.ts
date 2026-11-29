import { Controller, Get, Post, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { SocialService } from './social.service';
import { CreateSocialPostDto, GenerateMarketingCaptionDto } from './social.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles, Role } from '../common/roles.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('social')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('social')
export class SocialController {
  constructor(private readonly socialService: SocialService) {}

  @Post('posts/generate-caption')
  @ApiOperation({ summary: 'Generate structured Guppy promotional copy with AI Assistant (Admin only)' })
  async generateCaption(@Body() dto: GenerateMarketingCaptionDto) {
    return this.socialService.generateAiCaption(dto);
  }

  @Post('posts')
  @ApiOperation({ summary: 'Create social post or schedule publication (Admin only)' })
  async createPost(@Request() req: any, @Body() dto: CreateSocialPostDto) {
    return this.socialService.createPost(req.user.id, dto);
  }

  @Get('posts')
  @ApiOperation({ summary: 'Get all marketing posts and schedule history (Admin only)' })
  async getAllPosts() {
    return this.socialService.getAllPosts();
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get marketing performance and post metrics (Admin only)' })
  async getAnalytics() {
    return this.socialService.getMarketingAnalytics();
  }

  @Delete('schedules/:id')
  @ApiOperation({ summary: 'Cancel scheduled post (Admin only)' })
  async cancelSchedule(@Param('id') id: string) {
    return this.socialService.cancelSchedule(id);
  }
}
