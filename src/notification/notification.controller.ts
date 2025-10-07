import { Controller, Get, Post, Body, Patch, Param, Delete, Logger, UseGuards, HttpException, HttpStatus, Query } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../users/dto/get-user.dto';
import { User } from '../users/decorators/user.decorator';
import { PaginationParams } from '../loans/dto/pagination-params.dto';

@ApiTags('Notifications')
@Controller('notification')
export class NotificationController {
  logger : Logger = new Logger(NotificationController.name)
  constructor(private readonly notificationService: NotificationService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@User() getUser:GetUser,@Body() createNotificationDto: CreateNotificationDto) {
    try {
      return await this.notificationService.create(createNotificationDto,getUser);
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message ?? "Server Error",HttpStatus.BAD_REQUEST)
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('general')
  async findGeneral(@Query() paginationParams:PaginationParams,@User() getUser:GetUser) {
    try {
      const {take,skip} = paginationParams
      return await this.notificationService.findAll({
        take:take,
        skip:skip,
        where:{
          receiverId: getUser.userId,
          type:"general",
          trash:false
        }
      });
      
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message ?? "Server Error",HttpStatus.BAD_REQUEST)
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('loan')
  async findLoanRequets(@Query() paginationParams:PaginationParams,@User() getUser:GetUser) {
    try {
      const {take,skip} = paginationParams
      return await this.notificationService.findAll({
        take:take,
        skip:skip,
        where:{
          receiverId: getUser.userId,
          type:"loan",
          trash:false
        }
      });
      
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message ?? "Server Error",HttpStatus.BAD_REQUEST)
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    try {
      return await this.notificationService.findOne(+id)
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message ?? "Server Error",HttpStatus.BAD_REQUEST)
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('read/:id')
  async update(@Param('id') id: string, @User() getUser: GetUser) {
    try {
      return await this.notificationService.readNotification(+id, getUser);      
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message ?? "Server Error",HttpStatus.BAD_REQUEST)
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('trash/:id')
  async trash(@Param('id') id: string, @User() getUser: GetUser) {
    try {
      return await this.notificationService.trashNotification(+id, getUser);      
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message ?? "Server Error",HttpStatus.BAD_REQUEST)
    }
  }

}
