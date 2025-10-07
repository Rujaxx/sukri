import { HttpException, HttpStatus, Injectable, Logger, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { GetUser } from '../users/dto/get-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class NotificationService {
  logger : Logger = new Logger(NotificationService.name)
  constructor(private prisma:PrismaService){}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async create(createNotificationDto: CreateNotificationDto,getUser:GetUser) {
    try {
      const {title,body,receiverId,loanId} = createNotificationDto
      let notification:object
      if(!loanId){
        notification = await this.prisma.notification.create({
          data:{title:title,body:body,receiverId:receiverId,senderId:getUser.userId},
          select:{
            title:true,
            body:true
          }
        })
      }
      notification = await this.prisma.notification.create({
        data:{title:title,body:body,receiverId:receiverId,senderId:getUser.userId,loanId:loanId},
        select:{
          title:true,
          body:true
        }
      })
      return{
        statusCode: HttpStatus.ACCEPTED,
        success: true,
        message: "Notification sent/created successfully",

      }
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message ?? "Server Error",HttpStatus.BAD_REQUEST)
    }
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.NotificationWhereUniqueInput;
    where?: Prisma.NotificationWhereInput;
    orderBy?: Prisma.NotificationOrderByWithRelationInput;
  }) {
    try {
      const { skip, take, cursor,where, orderBy } = params;
      const notifications = await this.prisma.notification.findMany({
        skip,
        take,
        cursor,   
        where,
        orderBy,
        include:{
          sender:{
            select:{
              username:true,
              fullName:true,
              profileImg:true
            }
          }
        }
      });

      return {success:true,message:"notifications",data:notifications}
      
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST)
    }
  }

  async findOne(id: number) {
    try {
      const notification = await this.prisma.notification.findUnique({
        where:{id:id},
        select:{
          title:true,
          body:true
        }
      })

      return{
        success:true,message:"notification",data:notification
      }
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST)
    }
  }

  async readNotification(id: number,getUser:GetUser) {
    try {
      const notification = await this.prisma.notification.findUnique({
        where:{id:id}
      })

      if (!notification) {
        this.logger.error('Notification Not found');
        throw new HttpException(
          'Notification Not found',
          HttpStatus.NOT_FOUND,
        );
      }

      if(notification.receiverId != getUser.userId){
        throw new HttpException(
          'You are not authorized to see these',
          HttpStatus.UNAUTHORIZED,
        );
      }

      const update = await this.prisma.notification.update({
        where:{id:id},
        data:{read:true},
        select:{
          title:true,
          body:true
        }
      })

      return{
        success:true,message:"notification read",data:update
      }
    } catch (error) {
      
    }
  }

  async trashNotification(id: number,getUser:GetUser) {
    try {
      const notification = await this.prisma.notification.findUnique({
        where:{id:id}
      })

      if (!notification) {
        this.logger.error('Notification Not found');
        throw new HttpException(
          'Notification Not found',
          HttpStatus.NOT_FOUND,
        );
      }

      if(notification.receiverId != getUser.userId){
        throw new HttpException(
          'You are not authorized to see these',
          HttpStatus.UNAUTHORIZED,
        );
      }

      const update = await this.prisma.notification.update({
        where:{id:id},
        data:{trash:true},
        select:{
          title:true,
          body:true,
          read:true,
          trash:true
        }
      })

      return{
        success:true,message:"notification read",data:update
      }
    } catch (error) {
      
    }
  }
}
