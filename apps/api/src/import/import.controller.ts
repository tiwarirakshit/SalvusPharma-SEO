import { Body, Controller, Get, Header, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';
import { JwtAuthGuard, Roles, RolesGuard } from '../auth/roles';
import { ImportService, TEMPLATE_CSV } from './import.service';

class ImportDto {
  @IsOptional() @IsString() csv?: string;
  @IsOptional() @IsArray() rows?: Record<string, string>[];
  @IsOptional() @IsBoolean() dryRun?: boolean;
}

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN', 'EDITOR')
@Controller('admin/import')
export class ImportController {
  constructor(private svc: ImportService) {}

  @Get('products/template')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  template() { return TEMPLATE_CSV; }

  /** dryRun defaults to true: nothing is written until the client sends dryRun:false. */
  @Post('products')
  @HttpCode(200)
  products(@Body() b: ImportDto) { return this.svc.importProducts(b); }
}
