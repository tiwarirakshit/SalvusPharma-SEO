import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../core/prisma.service';
import { env } from '../core/env';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  private tokens(u: { id: string; email: string; role: string }) {
    const base = { sub: u.id, email: u.email, role: u.role };
    return {
      accessToken: this.jwt.sign({ ...base, typ: 'access' }, { secret: env.jwtSecret, expiresIn: '15m' }),
      refreshToken: this.jwt.sign({ ...base, typ: 'refresh' }, { secret: env.jwtRefreshSecret, expiresIn: '7d' }),
      user: { id: u.id, email: u.email, role: u.role },
    };
  }

  async login(email: string, password: string) {
    const u = await this.prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!u || !(await bcrypt.compare(password, u.passwordHash))) throw new UnauthorizedException('Invalid credentials');
    return this.tokens(u);
  }

  async refresh(refreshToken: string) {
    try {
      const p = this.jwt.verify(refreshToken, { secret: env.jwtRefreshSecret });
      if (p.typ !== 'refresh') throw new Error('bad type');
      const u = await this.prisma.user.findUnique({ where: { id: p.sub } });
      if (!u) throw new Error('no user');
      return this.tokens(u);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
