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
import { AuthService } from './auth.service';
import { AddMobile } from './dto/addMobile-auth.dto';
import { CheckVerificationCodeDto } from './dto/checkCode-auth.dto';
import { CreateAuthDto } from './dto/create-auth.dto';
import { ForgotPassword } from './dto/forgotPass-aut.dto';
import { LoginDto } from './dto/login-auth.dto';
import { Mobile } from './dto/mobile-auth.dto';
import { VerifyEmail } from './dto/verifyEmail-auth.dto';
import { ResetPassword } from './dto/resetPassword-auth.dto';
import { ResendEmailOtp } from './dto/resend-email-auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { GetUser } from '../users/dto/get-user.dto';
import { User } from '../users/decorators/user.decorator';
import { VerifyResetPassword } from './dto/verifyResetPassword-auth.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  logger: Logger = new Logger(AuthController.name);
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  async signup(@Body() createAuthDto: CreateAuthDto) {
    try {
      return await this.authService.createUser(createAuthDto);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    try {
      return this.authService.login(loginDto);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post('verifyemail')
  async confirmEmail(@Body() data: VerifyEmail) {
    try {
      return this.authService.confirmEmail(data);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post('resendemailotp')
  async resend(@Body() where: ResendEmailOtp) {
    try {
      return this.authService.resendCode(where);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post('addmobile')
  async addMobile(@Body() data: AddMobile) {
    try {
      return this.authService.addMobile(data);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post('resendmobileotp')
  async resendMobileCode(@Body() data: Mobile) {
    try {
      return this.authService.resendMobileCode(data);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @HttpCode(HttpStatus.ACCEPTED)
  @Post('confirmmobile')
  async confirmMobileCode(@Body() data: CheckVerificationCodeDto) {
    try {
      return this.authService.confirmMobileCode(data);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post('forgotpassword')
  async forgotPassword(@Body() data: ForgotPassword) {
    try {
      return await this.authService.forgotPassword(data);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('resetpassword')
  async resetPassword(@User() getUser:GetUser,@Body() data: ResetPassword) {
    try {
      return this.authService.resetPassword(data,getUser);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post('verifyResetPassword')
  async confirmResetPassword(@Body() data:VerifyResetPassword) {
    try {
      return this.authService.confirmResetPasswordCode(data);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post('admin/login')
  async adminLogin(@Body() loginDto: LoginDto) {
    try {
      return this.authService.AdminLogin(loginDto);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }
}
