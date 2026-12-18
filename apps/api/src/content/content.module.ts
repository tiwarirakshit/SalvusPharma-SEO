import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AiSettingsService } from './ai-settings.service';
import { ContentScheduler } from './content.scheduler';
import { ContentService } from './content.service';
import { GoogleIndexingService } from './google-indexing.service';

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [AiSettingsService, ContentService, ContentScheduler, GoogleIndexingService],
  exports: [AiSettingsService, ContentService, ContentScheduler],
})
export class ContentModule {}
