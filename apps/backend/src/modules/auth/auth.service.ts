import { Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) {}

  async login(email: string, password: string, ip = 'unknown') {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (user.isLocked) throw new ForbiddenException('Account locked');

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      const attempts = (user.failedAttempts ?? 0) + 1;
      await this.prisma.user.update({
        where: { id: user.id },
        data: { failedAttempts: attempts, isLocked: attempts >= 5 }
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = this.jwt.sign({ sub: user.id, role: user.role, email: user.email }, { secret: this.config.getOrThrow('JWT_ACCESS_SECRET'), expiresIn: this.config.get('JWT_ACCESS_EXPIRES') || '15m' });
    const refreshToken = this.jwt.sign({ sub: user.id, type: 'refresh' }, { secret: this.config.getOrThrow('JWT_REFRESH_SECRET'), expiresIn: this.config.get('JWT_REFRESH_EXPIRES') || '7d' });
    const refreshHash = await bcrypt.hash(refreshToken, 10);

    await this.prisma.user.update({ where: { id: user.id }, data: { refreshToken: refreshHash, failedAttempts: 0 } });
    await this.prisma.loginActivity.create({ data: { userId: user.id, ipAddress: ip, success: true } });

    return { accessToken, refreshToken, user: { email: user.email, role: user.role, fullName: user.fullName } };
  }

  async refresh(userId: string, refreshToken: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.refreshToken) throw new UnauthorizedException('Invalid refresh token');
    const ok = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!ok) throw new UnauthorizedException('Invalid refresh token');

    const accessToken = this.jwt.sign({ sub: user.id, role: user.role, email: user.email }, { secret: this.config.getOrThrow('JWT_ACCESS_SECRET'), expiresIn: this.config.get('JWT_ACCESS_EXPIRES') || '15m' });
    const newRefresh = this.jwt.sign({ sub: user.id, type: 'refresh' }, { secret: this.config.getOrThrow('JWT_REFRESH_SECRET'), expiresIn: this.config.get('JWT_REFRESH_EXPIRES') || '7d' });
    await this.prisma.user.update({ where: { id: user.id }, data: { refreshToken: await bcrypt.hash(newRefresh, 10) } });
    return { accessToken, refreshToken: newRefresh };
  }
}
