import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {}

  async sendOtp(to: string, code: string, subject: string): Promise<void> {
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');

    if (!user || !pass) {
      this.logger.log(`[DEV OTP] To: ${to} | Subject: ${subject} | Code: ${code}`);
      return;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `Breakuply <${user}>`,
      to,
      subject,
      html: `<p>Your Breakuply verification code is: <strong>${code}</strong></p><p>It expires in 15 minutes.</p>`,
    });
  }
}
