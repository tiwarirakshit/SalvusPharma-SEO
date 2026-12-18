import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { LeadType } from '@prisma/client';
import { IsEmail, IsEnum, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';
import { LeadsService } from './leads.service';

export class CreateLeadDto {
  @IsEnum(LeadType) type: LeadType;
  @IsString() @Length(2, 120) name: string;
  @IsString() @Matches(/^[+\d][\d\s\-()]{6,19}$/, { message: 'phone must be a valid phone number' }) phone: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() @MaxLength(160) company?: string;
  @IsOptional() @IsString() @MaxLength(80) state?: string;
  @IsOptional() @IsString() @MaxLength(80) district?: string;
  @IsOptional() @IsString() @MaxLength(2000) message?: string;
  @IsOptional() @IsString() @MaxLength(160) productSlug?: string;
  @IsOptional() @IsString() @MaxLength(300) sourcePath?: string;
}

@ApiTags('leads')
@Controller('leads')
export class LeadsController {
  constructor(private leads: LeadsService) {}

  @Post()
  @HttpCode(201)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  create(@Body() b: CreateLeadDto) {
    return this.leads.create({
      type: b.type,
      name: b.name.trim(),
      phone: b.phone.trim(),
      email: b.email ?? null,
      company: b.company ?? null,
      state: b.state ?? null,
      district: b.district ?? null,
      message: b.message ?? null,
      productSlug: b.productSlug ?? null,
      sourcePath: b.sourcePath ?? null,
    });
  }
}
