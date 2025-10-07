import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom, map } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  logger: Logger = new Logger(PaymentsService.name);
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private httpService: HttpService,
  ) {}
  base: string = 'https://api-m.sandbox.paypal.com';

  // call the create order method
  async createOrder() {
    try {
      const purchaseAmount = '100.00'; // TODO: pull prices from a database
      const accessToken = await this.generateAccessToken();
      const url = `${this.base}/v2/checkout/orders`;
      const data = JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [
          {
            amount: {
              currency_code: 'USD',
              value: purchaseAmount,
            },
          },
        ],
      });
      const config: object = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      };
      const response = this.httpService
        .post(url, data, config)
        .pipe(map((res) => res.data));
      const res = await lastValueFrom(response);
      return res;
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.response?.data ?? "Server Error", HttpStatus.BAD_REQUEST);
    }
  }

  // capture payment for an order
  async capturePayment(orderId: string) {
    try {
      const accessToken = await this.generateAccessToken();
      const url = `${this.base}/v2/checkout/orders/${orderId}/capture`;
      const config: object = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      };
      const response = this.httpService
        .post(url, {}, config)
        .pipe(map((res) => res.data));

      const res = await lastValueFrom(response);
      
      return res.data;
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.response?.data ?? "Server Error", HttpStatus.BAD_REQUEST);
    }
  }

  // generate access
  async generateAccessToken() {
    const CLIENT_ID = this.configService.get('PAYPAL_CLIENT_ID');
    const APP_SECRET = this.configService.get('PAYPAL_SECRET');
    try {
      const response = this.httpService
        .post(`${this.base}/v1/oauth2/token`, 'grant_type=client_credentials', {
          auth: {
            username: CLIENT_ID,
            password: APP_SECRET,
          },
        })
        .pipe(map((res) => res.data));
      const res = await lastValueFrom(response);
      return res.access_token;
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.response?.data ?? "Server Error", HttpStatus.BAD_REQUEST);
    }
  }

  // generate access
  async generateIdentityAccessToken(code:string) {  
    const CLIENT_ID = this.configService.get('PAYPAL_CLIENT_ID');
    const APP_SECRET = this.configService.get('PAYPAL_SECRET');
    try {
      const response = this.httpService
        .post(`${this.base}/v1/oauth2/token`, `grant_type=authorization_code&code=${code}`, {
          auth: {
            username: CLIENT_ID,
            password: APP_SECRET,
          },
        })
        .pipe(map((res) => res.data));
      const res = await lastValueFrom(response);
      return res.access_token;
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.response?.data ?? "Server Error", HttpStatus.BAD_REQUEST);
    }
  }

  

  // generate client token
  async generateClientToken() {
    const accessToken = await this.generateAccessToken();
    try {
      const response = this.httpService
        .post(
          `${this.base}/v1/identity/generate-token`,
          {},
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        )
        .pipe(map((res) => res.data));
      const res = await lastValueFrom(response);
      return res.client_token;
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.response?.data ?? "Server Error", HttpStatus.BAD_REQUEST);
    }
  }

  // Create a payout
  async createPayout() {
    try {
      let senderBatchId = 'Test_' + Math.random().toString(36).substring(7);
      let senderItemId = 'User_' + Math.random().toString(36).substring(7);
      let amount = '1.00'; // TODO: pull prices from a database
      const accessToken = await this.generateAccessToken();
      const url = `${this.base}/v1/payments/payouts`;
      const data = JSON.stringify({
        sender_batch_header: {
          recipient_type: 'EMAIL',
          email_message: 'SDK payouts test txn',
          note: 'Enjoy your Payout!!',
          sender_batch_id: senderBatchId,
          email_subject: 'This is a test transaction from SDK',
        },
        items: [
          {
            note: 'Your 1$ Payout!',
            amount: {
              currency: 'USD',
              value: amount,
            },
            receiver: 'sb-mzhtv10824896@personal.example.com', // take from database
            sender_item_id: senderItemId,
          },
        ],
      });
      const config: object = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      };
      const response = this.httpService
        .post(url, data, config)
        .pipe(map((res) => res.data));
      const res = await lastValueFrom(response);
      return res;
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.response?.data ?? "Server Error", HttpStatus.BAD_REQUEST);
    }
  }

   // Save paypal info
   async identity(code:string,userId:number) {
     try {
      const accessToken = await this.generateIdentityAccessToken(code);
      const response = this.httpService
        .get(
          `${this.base}/v1/identity/oauth2/userinfo?schema=openid`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        )
        .pipe(map((res) => res.data));
      const res = await lastValueFrom(response);
      return res;
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.response?.data ?? "Server Error", HttpStatus.BAD_REQUEST);
    }
  }

  findAll() {
    return `This action returns all payments`;
  }

  findOne(id: number) {
    return `This action returns a #${id} payment`;
  }

  update(id: number, updatePaymentDto: UpdatePaymentDto) {
    return `This action updates a #${id} payment`;
  }

  remove(id: number) {
    return `This action removes a #${id} payment`;
  }
}
 