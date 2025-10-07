import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GetUser } from '../users/dto/get-user.dto';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

@Injectable()
export class MessagesService {
  logger : Logger = new Logger(MessagesService.name)
  constructor(private prisma : PrismaService){}
  async create(createMessageDto: CreateMessageDto) {
    try {
      const { receiverId,senderId,text } = createMessageDto
      const message = await this.prisma.messages.create({
        data:{
          senderId:senderId,
          receiverId: receiverId,
          text: text
        }
      })

      return{
        success:true,
        statusCode:HttpStatus.CREATED,
        message:"message sent",
        data: message
      }
    } catch (error) {
      this.logger.error(error)
      return{
        success:false,
        statusCode:HttpStatus.BAD_REQUEST,
        message:error?.message ?? "Server Error" 
      }
    }
    }

  async history(id: number,getUser:GetUser) {
    try {
      const messages = await this.prisma.messages.findMany({
        where:{OR:[
        {
          senderId:id,
          receiverId:getUser.userId
        },
        {
          senderId:getUser.userId,
          receiverId:id
        },
        ]
          
        }
      })

      return{
        statusCode:HttpStatus.OK,
        data: messages
      }

    } catch (error) {
      this.logger.error(error)
      throw new HttpException(
        error?.message ?? "Server Error" ,
        HttpStatus.BAD_REQUEST
      )
    }
  }

  async chatList(getUser:GetUser) {
    try {
      const messages = await this.prisma.messages.findMany({
        where:{OR:[
        {
          receiverId:getUser.userId
        },
        {
          senderId:getUser.userId,
        },
        ],
        isDelete:false  
        }
      })
      let users = []
      
     const chatList= messages.forEach((user)=>{
       if(user.senderId != getUser.userId){
         users.push(user.senderId)

       }
       if(user.receiverId != getUser.userId){
         users.push(user.receiverId)
       }
     } 
      )
     const result = [...new Set(users)]

     console.log(result)

     const list = await this.prisma.user.findMany({
       where:{
         id:{in:result}
       }
     })
     
      return{
        statusCode:HttpStatus.OK,
        data: list
      }

    } catch (error) {
      this.logger.error(error)
      throw new HttpException(
        error?.message ?? "Server Error" ,
        HttpStatus.BAD_REQUEST
      )
    }
  }

  async deletHistory(id: number,getUser:GetUser) {
    try {
      const messages = await this.prisma.messages.updateMany({
        where:{OR:[
        {
          senderId:id,
          receiverId:getUser.userId
        },
        {
          senderId:getUser.userId,
          receiverId:id
        },
        ],
        isDelete:false 
        },
        data:{
          isDelete:true
        }
      })

      return{
        statusCode:HttpStatus.OK,
        message: "Deleted",
        data: messages
      }

    } catch (error) {
      this.logger.error(error)
      throw new HttpException(
        error?.message ?? "Server Error" ,
        HttpStatus.BAD_REQUEST
      )
    }
  }

  
  }