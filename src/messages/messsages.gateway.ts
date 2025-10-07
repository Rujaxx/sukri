import {
    SubscribeMessage,
    WebSocketGateway,
    OnGatewayInit,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
   } from '@nestjs/websockets';
   import { Logger, ParseUUIDPipe } from '@nestjs/common';
   import { Socket, Server } from 'socket.io';
   import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { TypingMessage } from './dto/typing-message.dto';
   
   @WebSocketGateway({
     cors: {
       origin: '*',
     },
   })
   export class MessagesGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {

    constructor(private messagesService:MessagesService){}
   
    @WebSocketServer() server: Server;
    private logger: Logger = new Logger('AppGateway');
   
    @SubscribeMessage('msgToServer')
    handleMessage(client: Socket, payload: CreateMessageDto): void {
      this.server.emit('msgToClient', payload);
      this.messagesService.create(payload);
    }

    @SubscribeMessage('typing')
    handleTyping(client: Socket, payload: TypingMessage): void {
      this.server.emit('typing', payload);
    }
   
    afterInit(server: Server) {
     this.logger.log('Init');
    }
   
    handleDisconnect(client: Socket) {
     this.logger.log(`Client disconnected: ${client.id}`);
    }
   
    handleConnection(client: Socket, ...args: any[]) {
     this.logger.log(`Client connected: ${client.id}`);
    }
   }