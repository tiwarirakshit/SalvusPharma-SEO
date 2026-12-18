import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator';
import { TrackService } from './track.service';

class CrawlerDto {
  @IsString() @MaxLength(500) userAgent: string;
  @IsString() @MaxLength(500) path: string;
  @IsOptional() @IsInt() status?: number;
}

@ApiTags('track')
@Controller('track')
export class TrackController {
  constructor(private track: TrackService) {}

  @Post('crawler')
  @HttpCode(204)
  async crawler(@Body() b: CrawlerDto) {
    await this.track.record(b.userAgent, b.path, b.status);
  }
}
