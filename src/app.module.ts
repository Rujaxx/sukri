import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { EmailModule } from './email/email.module';
import {SmsService} from './twillio/twillio.service';
import { TwillioModule } from './twillio/twillio.module';
import { FilesService } from './files/files.service';
import { UsersModule } from './users/users.module';
import { FilesModule } from './files/files.module';
import { PassbaseModule } from './passbase/passbase.module';
import { PaymentsModule } from './payments/payments.module';
import { LoansModule } from './loans/loans.module';
import { NotificationModule } from './notification/notification.module';
import { MessagesModule } from './messages/messages.module';
import { StripeModule } from './stripe/stripe.module';


@Module({
  imports: [ 
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    PrismaModule,
    EmailModule,
    TwillioModule,
    UsersModule,
    FilesModule,
    PassbaseModule,
    PaymentsModule,
    LoansModule,
    NotificationModule,
    MessagesModule,
    StripeModule
  ],
  controllers: [AppController],
  providers: [AppService, SmsService, FilesService],
})
export class AppModule {}
