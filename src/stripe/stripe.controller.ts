import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    HttpCode,
    HttpStatus,
    Logger,
    HttpException,
    Req,
    UseGuards,
  } from '@nestjs/common';
  import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
  import { Prisma } from '@prisma/client';
import { CreateStripePaymentDto } from './dto/stripe-payment.dto';
import { StripeService } from './stripe.service';
  

  @ApiTags('Stripe Payment')
  @Controller('stripe')
  export class StripeController {
    logger: Logger = new Logger(StripeController.name);
    constructor(private readonly StripeService: StripeService) {}
   @Post("create-payment")
   async createStripePayment(@Body() CreateStripePaymentDto: CreateStripePaymentDto){
    try{
        await this.StripeService.createStripePayment(CreateStripePaymentDto)

    }catch(error){
      console.log(error)
        this.logger.error(error);
        throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
   }
  
    
  }
  