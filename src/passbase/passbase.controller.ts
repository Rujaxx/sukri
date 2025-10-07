import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PassbaseService } from './passbase.service';
import { CreatePassbaseDto } from './dto/create-passbase.dto';
import { UpdatePassbaseDto } from './dto/update-passbase.dto';

@Controller('passbase')
export class PassbaseController {
  constructor(private readonly passbaseService: PassbaseService) {}

  @Post('webhook')
  webhook(@Body() data: any) {
    return this.passbaseService.webhook(data);
  }
}
