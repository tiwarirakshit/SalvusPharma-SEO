import { Global, Module } from '@nestjs/common';
import { TrackController } from './track.controller';
import { TrackService } from './track.service';

@Global()
@Module({ controllers: [TrackController], providers: [TrackService], exports: [TrackService] })
export class TrackModule {}
