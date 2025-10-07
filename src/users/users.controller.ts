import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, UseInterceptors, UploadedFile, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { UsersService } from './users.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { Express } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { GetUser } from './dto/get-user.dto';
import { User } from './decorators/user.decorator';
import { UpdatePassword } from './dto/update-password.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Esign } from './dto/esign-user.dto';
import { PersonalDetails } from './dto/personalDetails.dto';
import { FindByJanjikuAccNo } from './dto/find-user.dto';
import { ProfileImg } from './dto/profile-user.dto';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  logger : Logger = new Logger(UsersController.name)
  constructor(private readonly usersService: UsersService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('my')
  async profile(@User() getUser:GetUser) {
    try {
      return await this.usersService.profile(getUser);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  async updatePassword(@User() getUser:GetUser,@Body() data:UpdatePassword) {
    try {
      return await this.usersService.updatePassword(getUser,data);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('addPersonalDetails')
  async addPersonalDetails(@User() getUser:GetUser,@Body() data:PersonalDetails) {
    try {
      return await this.usersService.addPersonal(getUser,data);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('generateAccNo')
  async generateAccNo(@User() getUser:GetUser) {
    try {
      return await this.usersService.addJanjiKuAccNo(getUser);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('findByJanjikuAccNo')
  async getOneLender(@User() getUser:GetUser,@Body() input :FindByJanjikuAccNo) {
    try {
      const upper = input.janjikuAccNo.toUpperCase()
      return await this.usersService.getOneByJanjikuAccNo(getUser,upper);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('getOne/:id')
  async getOneUser(@User() getUser:GetUser,@Param('id') id :number) {
    try {
      return await this.usersService.getOneUser(getUser,+id);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  // @ApiBearerAuth()
  // @UseGuards(JwtAuthGuard)
  // @UseInterceptors(FileInterceptor('file'))
  // @Post('esign')
  // async addEsign(@User() getUser: GetUser,@Body() data:Esign) {
  //   try {
  //     return await this.usersService.addEsign(getUser.userId, data.esign);
  //   } catch (error) {
  //     this.logger.error(error);
  //     throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
  //   }
  // }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('profileImg')
  async addProfileImage(@User() getUser: GetUser,@Body() data:ProfileImg) {
    try {
      return await this.usersService.addProfileImage(getUser.userId, data.profileImg);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

}


