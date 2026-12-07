import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController, FishCounterController } from './ai.controller';

@Module({
  controllers: [AiController, FishCounterController],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
