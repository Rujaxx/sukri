import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import {SmsService} from './twillio.service';

@Module({
    imports:[ConfigModule],
    providers: [SmsService],
    exports:[SmsService]
})
export class TwillioModule {}
