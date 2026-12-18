import { Module } from '@nestjs/common';
import { ContentModule } from '../content/content.module';
import { AiSettingsController, ContentController, CrudController, DashboardController, SeoOverridesController } from './admin.controllers';
import { CrudService } from './crud.service';

@Module({
  imports: [ContentModule],
  // CrudController last (generic :resource routes).
  controllers: [DashboardController, AiSettingsController, SeoOverridesController, ContentController, CrudController],
  providers: [CrudService],
})
export class AdminModule {}
