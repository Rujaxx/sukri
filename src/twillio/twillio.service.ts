import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { User, Prisma } from '@prisma/client';
import { Twilio } from 'twilio';

@Injectable()
export class SmsService {
  logger: Logger = new Logger(SmsService.name);
  private twilioClient: Twilio;

  constructor(private prisma: PrismaService,private readonly configService: ConfigService,) {
    const accountSid = configService.get('TWILIO_ACCOUNT_SID');
    const authToken = configService.get('TWILIO_AUTH_TOKEN');

    this.twilioClient = new Twilio(accountSid, authToken);
  }

  async confirmPhoneNumber(phoneNumber: string, verificationCode: string) {
    try {
      const serviceSid = this.configService.get(
        'TWILIO_VERIFICATION_SERVICE_SID',
      );

      const result = await this.twilioClient.verify
        .services(serviceSid)
        .verificationChecks.create({ to: phoneNumber, code: verificationCode });

      if (!result.valid || result.status !== 'approved') {
        throw new BadRequestException('Wrong code provided');
      }
    } catch (error) {
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  initiatePhoneNumberVerification(phoneNumber: string) {
    try {
      const serviceSid = this.configService.get(
        'TWILIO_VERIFICATION_SERVICE_SID',
      );

      return this.twilioClient.verify
        .services(serviceSid)
        .verifications.create({ to: phoneNumber, channel: 'whatsapp' });
    } catch (error) {
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }
}
