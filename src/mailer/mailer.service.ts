import { Injectable, Logger } from '@nestjs/common';
import fs from 'node:fs/promises';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';
import Handlebars from 'handlebars';
import { EmailParams, MailerSend, Recipient, Sender } from 'mailersend';
import { AllConfigType } from '../config/config.type';

@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);

  private readonly provider: 'smtp' | 'mailersend';
  private readonly transporter?: nodemailer.Transporter;
  private readonly mailerSend?: MailerSend;
  constructor(private readonly configService: ConfigService<AllConfigType>) {
    const mailConfig = configService.getOrThrow('mail', { infer: true });
    this.provider = mailConfig.provider ?? 'smtp';

    if (this.provider === 'smtp') {
      const host = mailConfig.host;
      if (!host) {
        throw new Error(
          'MAIL_HOST is required when MAIL_PROVIDER is set to smtp',
        );
      }

      this.transporter = nodemailer.createTransport({
        host,
        port: mailConfig.port,
        ignoreTLS: mailConfig.ignoreTLS,
        secure: mailConfig.secure,
        requireTLS: mailConfig.requireTLS,
        auth: {
          user: mailConfig.user,
          pass: mailConfig.password,
        },
      });

      return;
    }

    const apiKey = mailConfig.mailersend?.apiKey;
    if (!apiKey) {
      throw new Error(
        'MAILERSEND_API_KEY is required when MAIL_PROVIDER is set to mailersend',
      );
    }

    this.mailerSend = new MailerSend({ apiKey });
  }

  async sendMail({
    templatePath,
    context,
    ...mailOptions
  }: nodemailer.SendMailOptions & {
    templatePath: string;
    context: Record<string, unknown>;
  }): Promise<void> {
    let html: string | undefined;
    if (templatePath) {
      const template = await fs.readFile(templatePath, 'utf-8');
      html = Handlebars.compile(template, {
        strict: true,
      })(context);
    }

    const defaultFrom = `"${this.configService.get('mail.defaultName', {
      infer: true,
    })}" <${this.configService.get('mail.defaultEmail', {
      infer: true,
    })}>`;

    const subjectForLog = mailOptions.subject
      ? mailOptions.subject.toString()
      : '';
    const toForLog = this.normalizeAddressList(mailOptions.to)
      .map((r) => r.email)
      .join(', ');
    this.logger.log(
      `Sending email via ${this.provider}: to=[${toForLog}] subject="${subjectForLog}"`,
    );

    if (this.provider === 'smtp') {
      try {
        const info = await this.transporter?.sendMail({
          ...mailOptions,
          from: mailOptions.from ? mailOptions.from : defaultFrom,
          html: mailOptions.html ? mailOptions.html : html,
        });
        this.logger.log(
          `Email sent via smtp: messageId=${(info as any)?.messageId ?? 'n/a'}`,
        );
      } catch (error) {
        this.logger.error(
          `SMTP send failed: to=[${toForLog}] subject="${subjectForLog}"`,
          error instanceof Error ? error.stack : undefined,
        );
        throw error;
      }
      return;
    }

    try {
      const result = await this.sendMailViaMailerSend({
        ...mailOptions,
        from: mailOptions.from ? mailOptions.from : defaultFrom,
        html: mailOptions.html ? mailOptions.html : html,
      });
      this.logger.log(`Email sent via mailersend: ${result ? 'ok' : 'ok'}`);
    } catch (error) {
      this.logger.error(
        `MailerSend send failed: to=[${toForLog}] subject="${subjectForLog}"`,
        error instanceof Error ? error.stack : undefined,
      );
      throw error;
    }
  }

  private parseSingleAddress(value: string): { email: string; name?: string } {
    const trimmed = value.trim();
    const match = trimmed.match(/^(.*)<([^>]+)>$/);
    if (match) {
      const name = match[1].trim().replace(/^"|"$/g, '');
      const email = match[2].trim();
      return { email, name: name || undefined };
    }

    return { email: trimmed };
  }

  private normalizeAddressList(
    input: unknown,
  ): Array<{ email: string; name?: string }> {
    if (!input) {
      return [];
    }

    if (typeof input === 'string') {
      return input
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => this.parseSingleAddress(part));
    }

    if (Array.isArray(input)) {
      return input.flatMap((item) => this.normalizeAddressList(item));
    }

    if (typeof input === 'object') {
      const maybeAddress = input as { address?: string; name?: string };
      if (maybeAddress.address) {
        return [
          {
            email: maybeAddress.address,
            name: maybeAddress.name || undefined,
          },
        ];
      }
    }

    return [];
  }

  private async sendMailViaMailerSend(
    mailOptions: nodemailer.SendMailOptions,
  ): Promise<unknown> {
    if (!this.mailerSend) {
      throw new Error('MailerSend client was not initialized');
    }

    if (mailOptions.attachments && mailOptions.attachments.length > 0) {
      throw new Error(
        'MailerSend provider does not support nodemailer attachments via this adapter',
      );
    }

    const subject = (mailOptions.subject ?? '').toString();
    if (!subject) {
      throw new Error('Email subject is required');
    }

    const toList = this.normalizeAddressList(mailOptions.to);
    if (toList.length === 0) {
      throw new Error('Email recipient (to) is required');
    }

    const ccList = this.normalizeAddressList(mailOptions.cc);
    const bccList = this.normalizeAddressList(mailOptions.bcc);

    const mailConfig = this.configService.getOrThrow('mail', { infer: true });
    const configuredFromEmail =
      mailConfig.mailersend?.fromEmail || mailConfig.defaultEmail;
    const configuredFromName =
      mailConfig.mailersend?.fromName || mailConfig.defaultName;

    const fromList = this.normalizeAddressList(mailOptions.from);
    const from = fromList[0] ?? {
      email: configuredFromEmail,
      name: configuredFromName,
    };

    if (!from?.email) {
      throw new Error('Sender email (from) is required');
    }

    const emailParams = new EmailParams()
      .setFrom(new Sender(from.email, from.name ?? configuredFromName ?? ''))
      .setTo(toList.map((r) => new Recipient(r.email, r.name ?? '')))
      .setSubject(subject);

    if (ccList.length > 0) {
      (emailParams as any).setCc(
        ccList.map((r) => new Recipient(r.email, r.name ?? '')),
      );
    }

    if (bccList.length > 0) {
      (emailParams as any).setBcc(
        bccList.map((r) => new Recipient(r.email, r.name ?? '')),
      );
    }

    const text =
      typeof mailOptions.text === 'string' ? mailOptions.text : undefined;
    const html =
      typeof mailOptions.html === 'string' ? mailOptions.html : undefined;

    if (text) {
      emailParams.setText(text);
    }

    if (html) {
      emailParams.setHtml(html);
    }

    return this.mailerSend.email.send(emailParams);
  }
}
