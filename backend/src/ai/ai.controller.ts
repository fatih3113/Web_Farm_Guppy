import {
  Controller,
  Post,
  Get,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles, Role } from '../common/roles.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';

@ApiTags('ai')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai/guppy-health')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('analyze')
  @ApiOperation({ summary: 'Analyze Guppy fish photo for health check (Customer)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async analyze(@Request() req: any, @UploadedFile() file: Express.Multer.File) {
    return this.aiService.analyzeGuppyHealth(req.user.id, file);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get current customer fish health analysis history' })
  async getHistory(@Request() req: any) {
    return this.aiService.getCustomerHistory(req.user.id);
  }

  @Get('stats')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get AI inspection stats and disease occurrences (Admin)' })
  async getStats() {
    return this.aiService.getAdminStats();
  }
}
