import { Controller, Get, Post, Body, Patch, Param, Delete, HttpException, HttpStatus, Logger, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Identity } from './dto/identity-payment.dto';
import { User } from '../users/decorators/user.decorator';
import { GetUser } from '../users/dto/get-user.dto';

@ApiTags('Paypal')
@Controller('payments')
export class PaymentsController {
  logger : Logger = new Logger(PaymentsController.name)
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('payout')
  async createPayout() {
    try {
      return await this.paymentsService.createPayout();
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('createOrder')
  async createOrder() {
    try {
      return await this.paymentsService.createOrder();
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error, HttpStatus.BAD_REQUEST);
    }
  }

  //  unique client token
  @Get('clientToken')
  async clientToken() {
    try {
      return await this.paymentsService.generateClientToken();
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('capturePayment/:orderId')
  async capturePayment(@Param('orderId') orderId: string) {
    try {
      return await this.paymentsService.capturePayment(orderId);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('identity')
  async addPaypal(@User() getUser: GetUser, @Body() identity:Identity) {
    try {
      return await this.paymentsService.identity(identity.code,getUser.userId);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error ?? "Bad Request", HttpStatus.BAD_REQUEST);
    }
  }

  // @Get()
  // findAll() {
  //   return this.paymentsService.findAll();
  // }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.paymentsService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updatePaymentDto: UpdatePaymentDto) {
  //   return this.paymentsService.update(+id, updatePaymentDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.paymentsService.remove(+id);
  // }
}
