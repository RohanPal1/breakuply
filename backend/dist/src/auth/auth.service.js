"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = __importStar(require("bcryptjs"));
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
const email_service_1 = require("./email.service");
let AuthService = class AuthService {
    prisma;
    jwtService;
    redis;
    emailService;
    constructor(prisma, jwtService, redis, emailService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.redis = redis;
        this.emailService = emailService;
    }
    async register(email, password, displayName, isAdultVerified) {
        if (!isAdultVerified) {
            throw new common_1.ConflictException('You must confirm you are 18+ to join Breakuply.');
        }
        const existing = await this.prisma.user.findUnique({ where: { email } });
        if (existing) {
            throw new common_1.ConflictException('An account with this email already exists.');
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
    async verifyEmailOtp(email, code) {
        const stored = await this.redis.getClient().get(`email-otp:${email}`);
        if (!stored || stored !== code) {
            throw new common_1.BadRequestException('Invalid or expired verification code.');
        }
        const user = await this.prisma.user.findUnique({
            where: { email },
            include: { profile: true },
        });
        if (!user)
            throw new common_1.UnauthorizedException('User not found.');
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
    async sendLoginOtp(email) {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (!user)
            throw new common_1.UnauthorizedException('No account found with this email.');
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        await this.redis.getClient().set(`email-otp:${email}`, code, 'EX', 900);
        await this.emailService.sendOtp(email, code, 'Your Breakuply sign-in code');
        return { message: 'Sign-in code sent to your email.' };
    }
    async login(email, password) {
        const user = await this.prisma.user.findUnique({
            where: { email },
            include: { profile: true },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials.');
        }
        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
            throw new common_1.UnauthorizedException('Invalid credentials.');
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
    async forgotPassword(email) {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (!user) {
            return { message: 'If that email exists, a reset code has been sent.' };
        }
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        await this.redis.getClient().set(`pwd-reset:${email}`, code, 'EX', 900);
        await this.emailService.sendOtp(email, code, 'Reset your Breakuply password');
        return { message: 'If that email exists, a reset code has been sent.' };
    }
    async resetPassword(email, code, newPassword) {
        const stored = await this.redis.getClient().get(`pwd-reset:${email}`);
        if (!stored || stored !== code) {
            throw new common_1.BadRequestException('Invalid or expired reset code.');
        }
        const passwordHash = await bcrypt.hash(newPassword, 10);
        await this.prisma.user.update({
            where: { email },
            data: { passwordHash },
        });
        await this.redis.del(`pwd-reset:${email}`);
        return { message: 'Password updated successfully.' };
    }
    async deleteAccount(userId) {
        await this.prisma.user.delete({ where: { id: userId } });
        return { deleted: true };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        redis_service_1.RedisService,
        email_service_1.EmailService])
], AuthService);
//# sourceMappingURL=auth.service.js.map