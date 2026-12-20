import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {}

  async sendOtp(to: string, code: string, subject: string): Promise<void> {
    const brevoKey = this.configService.get<string>('BREVO_API_KEY');
    const brevoSender = this.configService.get<string>('BREVO_SENDER_EMAIL', 'rpboy022@gmail.com');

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

    const resendKey = this.configService.get<string>('RESEND_API_KEY');
    const from = this.configService.get<string>('EMAIL_FROM', 'Breakuply <onboarding@resend.dev>');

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

    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');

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
    } catch (err) {
      this.logger.warn(`SMTP failed (${(err as Error).message}). [OTP] To: ${to} | Code: ${code}`);
    }
  }
}
