import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { GetUser } from '../users/dto/get-user.dto';
import { User } from '../users/decorators/user.decorator';

@ApiTags("Messages")
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  // @Post()
  // create(@Body() createMessageDto: CreateMessageDto) {
  //   return this.messagesService.create(createMessageDto);
  // }

  // @Get()
  // findAll() {
  //   return this.messagesService.findAll();
  // }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('chatHistory/:id')
  async history(@Param('id') id: string,@User()getUser:GetUser) {
    return await this.messagesService.history(+id,getUser);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('deleteHistory/:id')
  async deleteHistory(@Param('id') id: string,@User()getUser:GetUser) {
    return await this.messagesService.deletHistory(+id,getUser);
  }


  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('chatlist')
  chatList(@User()getUser:GetUser) {
    return this.messagesService.chatList(getUser);
  }
  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateMessageDto: UpdateMessageDto) {
  //   return this.messagesService.update(+id, updateMessageDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.messagesService.remove(+id);
  // }
}
