import { Module } from '@nestjs/common';
import { PassbaseService } from './passbase.service';
import { PassbaseController } from './passbase.controller';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports:[ConfigModule],
  controllers: [PassbaseController],
  providers: [PassbaseService]
})
export class PassbaseModule {}
