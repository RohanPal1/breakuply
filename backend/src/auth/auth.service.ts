import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { EmailService } from './email.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly redis: RedisService,
    private readonly emailService: EmailService,
  ) {}

  async register(email: string, password: string, displayName: string, isAdultVerified: boolean) {
    if (!isAdultVerified) {
      throw new ConflictException('You must confirm you are 18+ to join Breakuply.');
    }

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        isAdultVerified,
        profile: {
          create: { displayName },
        },
        consentRecords: {
          create: {
            purpose: 'PLATFORM_TERMS_AND_PRIVACY',
            consentVersion: '1.0',
          },
        },
      },
      include: { profile: true },
    });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await this.redis.getClient().set(`email-otp:${email}`, code, 'EX', 900);
    await this.emailService.sendOtp(email, code, 'Verify your Breakuply account');

    return {
      requiresVerification: true,
      email: user.email,
      message: 'Verification code sent to your email.',
    };
  }

  async verifyEmailOtp(email: string, code: string) {
    const stored = await this.redis.getClient().get(`email-otp:${email}`);
    if (!stored || stored !== code) {
      throw new BadRequestException('Invalid or expired verification code.');
    }
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });
    if (!user) throw new UnauthorizedException('User not found.');

    await this.redis.del(`email-otp:${email}`);
    const token = this.jwtService.sign({ sub: user.id, email: user.email });
    return {
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.profile?.displayName,
      },
    };
  }

  async sendLoginOtp(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('No account found with this email.');
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await this.redis.getClient().set(`email-otp:${email}`, code, 'EX', 900);
    await this.emailService.sendOtp(email, code, 'Your Breakuply sign-in code');
    return { message: 'Sign-in code sent to your email.' };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const token = this.jwtService.sign({ sub: user.id, email: user.email });
    return {
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.profile?.displayName,
      },
    };
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      return { message: 'If that email exists, a reset code has been sent.' };
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await this.redis.getClient().set(`pwd-reset:${email}`, code, 'EX', 900);
    await this.emailService.sendOtp(email, code, 'Reset your Breakuply password');
    return { message: 'If that email exists, a reset code has been sent.' };
  }

  async resetPassword(email: string, code: string, newPassword: string) {
    const stored = await this.redis.getClient().get(`pwd-reset:${email}`);
    if (!stored || stored !== code) {
      throw new BadRequestException('Invalid or expired reset code.');
    }
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { email },
      data: { passwordHash },
    });
    await this.redis.del(`pwd-reset:${email}`);
    return { message: 'Password updated successfully.' };
  }

  async deleteAccount(userId: string) {
    await this.prisma.user.delete({ where: { id: userId } });
    return { deleted: true };
  }
}
