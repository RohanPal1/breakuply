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
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer = __importStar(require("nodemailer"));
let EmailService = EmailService_1 = class EmailService {
    configService;
    logger = new common_1.Logger(EmailService_1.name);
    constructor(configService) {
        this.configService = configService;
    }
    async sendOtp(to, code, subject) {
        const brevoKey = this.configService.get('BREVO_API_KEY');
        const brevoSender = this.configService.get('BREVO_SENDER_EMAIL', 'rpboy022@gmail.com');
        if (brevoKey) {
            const res = await fetch('https://api.brevo.com/v3/smtp/email', {
                method: 'POST',
                headers: {
                    'api-key': brevoKey,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    sender: { name: 'Breakuply', email: brevoSender },
                    to: [{ email: to }],
                    subject,
                    htmlContent: `<p>Your Breakuply verification code is: <strong>${code}</strong></p><p>It expires in 15 minutes.</p>`,
                }),
            });
            if (!res.ok) {
                this.logger.warn(`Brevo failed (${res.status}): ${await res.text()}`);
            }
            return;
        }
        const resendKey = this.configService.get('RESEND_API_KEY');
        const from = this.configService.get('EMAIL_FROM', 'Breakuply <onboarding@resend.dev>');
        if (resendKey) {
            await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${resendKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    from,
                    to: [to],
                    subject,
                    html: `<p>Your Breakuply verification code is: <strong>${code}</strong></p><p>It expires in 15 minutes.</p>`,
                }),
            });
            return;
        }
        const user = this.configService.get('SMTP_USER');
        const pass = this.configService.get('SMTP_PASS');
        if (!user || !pass) {
            this.logger.log(`[DEV OTP] To: ${to} | Subject: ${subject} | Code: ${code}`);
            return;
        }
        try {
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: { user, pass },
                connectionTimeout: 5000,
            });
            await transporter.sendMail({
                from: `Breakuply <${user}>`,
                to,
                subject,
                html: `<p>Your Breakuply verification code is: <strong>${code}</strong></p><p>It expires in 15 minutes.</p>`,
            });
        }
        catch (err) {
            this.logger.warn(`SMTP failed (${err.message}). [OTP] To: ${to} | Code: ${code}`);
        }
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map