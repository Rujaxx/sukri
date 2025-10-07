import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CreateStripePaymentDto } from './dto/stripe-payment.dto';
import { HttpService  } from '@nestjs/axios';
import { lastValueFrom, map } from 'rxjs';
import qs from "qs"


@Injectable()
export class StripeService {
  logger: Logger = new Logger(StripeService.name);
  constructor(
    private httpService: HttpService
  ) {}
  
   base: string = 'https://api.stripe.com/v1';

  async createStripePayment(CreateStripePaymentDto:CreateStripePaymentDto){
    try{
      const url = `${this.base}/charges`;
      const data =JSON.stringify({
        source : "tok_amex",
        amount : 5000,
        currency:"gbp",
        description:"string"
      });
   
      const config: object = {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': 'Basic c2tfdGVzdF81MUxrSHdTSGRyb2F1cXExR3NBOUJTNFRJSjl3NjdyVGo4UDdRYWJ1MWZ6ejlaY00wN1l6bVV4TXk2Qm9MQkI0TmtLakFqaWM3c0d1dVk2RDh2TlJraU56MjAwNFFJYWd2VFE6', 
        },
      };
      const response = this.httpService
        .post("https://api.stripe.com/v1/charges",data, config)
        .pipe(map((res) => res.data));
      const res = await lastValueFrom(response);
      return res;
    }catch(error){
      console.log(error)
      throw new HttpException(error?.response?.data ?? "Server Error", HttpStatus.BAD_REQUEST);
    }
  }
}



