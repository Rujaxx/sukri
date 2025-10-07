import { Injectable } from '@nestjs/common';
import { createTransport } from 'nodemailer';
import * as Mail from 'nodemailer/lib/mailer';
import { ConfigService } from '@nestjs/config';
 
@Injectable()
export class EmailService {
  private nodemailerTransport: Mail;
 
  constructor(
    protected readonly configService: ConfigService
  ) {
    this.nodemailerTransport = createTransport({
        host: "smtpout.secureserver.net",
        port: 465,
      auth: {
        user: configService.get('EMAIL_USER'),
        pass: configService.get('EMAIL_PASSWORD'),
      }
    });
  }
 
  sendMail(options: Mail.Options) {
    return this.nodemailerTransport.sendMail(options);
  }
}