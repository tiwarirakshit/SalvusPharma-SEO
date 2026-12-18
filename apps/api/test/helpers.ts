import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/setup';

process.env.NODE_ENV = 'test';
process.env.DISABLE_CRON = '1';

export async function createApp(): Promise<INestApplication> {
  const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = mod.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

export async function login(app: INestApplication, email = 'admin@salvuspharma.com', password = 'ChangeMe!2026') {
  const res = await request(app.getHttpServer()).post('/api/v1/auth/login').send({ email, password });
  return res.body.accessToken as string;
}
