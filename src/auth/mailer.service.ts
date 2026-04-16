import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerService {
  constructor(private readonly configService: ConfigService) {}

  private createTransporter() {
    const smtpHost = this.configService.get<string>('SMTP_HOST', '');
    const smtpPort = this.configService.get<number>('SMTP_PORT', 587);
    const smtpUser = this.configService.get<string>('SMTP_USER', '');
    const smtpPass = this.configService.get<string>('SMTP_PASS', '');

    if (!smtpHost || !smtpUser || !smtpPass) {
      throw new InternalServerErrorException('SMTP configuration is missing');
    }

    return nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: this.configService.get<boolean>('SMTP_SECURE', false),
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
  }

  async sendGenericEmail(to: string, subject: string, message: string) {
    const smtpFrom = this.configService.get<string>('SMTP_FROM', '');
    if (!smtpFrom) {
      throw new InternalServerErrorException('SMTP configuration is missing');
    }

    const transporter = this.createTransporter();

    await transporter.sendMail({
      from: smtpFrom,
      to,
      subject,
      text: message,
      html: `<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;"><p>${message}</p></div>`,
    });
  }

  async sendPasswordResetEmail(email: string, name: string, resetUrl: string) {
    const smtpFrom = this.configService.get<string>('SMTP_FROM', '');

    if (!smtpFrom) {
      throw new InternalServerErrorException('SMTP configuration is missing');
    }

    const transporter = this.createTransporter();

    await transporter.sendMail({
      from: smtpFrom,
      to: email,
      subject: 'Reset your password',
      text: `Hello ${name},\n\nUse this link to reset your password: ${resetUrl}\n\nIf you did not request this, ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
          <h2>Password reset request</h2>
          <p>Hello ${name},</p>
          <p>We received a request to reset your password. Use the link below to continue:</p>
          <p><a href="${resetUrl}" target="_blank" rel="noreferrer">Reset Password</a></p>
          <p>If the button does not work, copy and paste this URL into your browser:</p>
          <p>${resetUrl}</p>
          <p>If you did not request this, you can safely ignore this email.</p>
        </div>
      `,
    });
  }
}