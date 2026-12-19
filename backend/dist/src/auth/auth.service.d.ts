import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { EmailService } from './email.service';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    private readonly redis;
    private readonly emailService;
    constructor(prisma: PrismaService, jwtService: JwtService, redis: RedisService, emailService: EmailService);
    register(email: string, password: string, displayName: string, isAdultVerified: boolean): Promise<{
        requiresVerification: boolean;
        email: string | null;
        message: string;
    }>;
    verifyEmailOtp(email: string, code: string): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string | null;
            displayName: string | undefined;
        };
    }>;
    sendLoginOtp(email: string): Promise<{
        message: string;
    }>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string | null;
            displayName: string | undefined;
        };
    }>;
    forgotPassword(email: string): Promise<{
        message: string;
    }>;
    resetPassword(email: string, code: string, newPassword: string): Promise<{
        message: string;
    }>;
    deleteAccount(userId: string): Promise<{
        deleted: boolean;
    }>;
}
