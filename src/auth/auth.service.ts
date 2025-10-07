import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { User, Prisma } from '@prisma/client';
import { EmailService } from '../email/email.service';
import { VerifyEmail } from './dto/verifyEmail-auth.dto';
import { AddMobile } from './dto/addMobile-auth.dto';
import { SmsService } from '../twillio/twillio.service';
import { Mobile } from './dto/mobile-auth.dto';
import { CheckVerificationCodeDto } from './dto/checkCode-auth.dto';
import { ForgotPassword } from './dto/forgotPass-aut.dto';
import { ResetPassword } from './dto/resetPassword-auth.dto';
import { ConfigService } from '@nestjs/config';
import { GetUser } from '../users/dto/get-user.dto';
import { VerifyResetPassword } from './dto/verifyResetPassword-auth.dto';
import { LoginDto } from './dto/login-auth.dto';
import {ROLE} from  "./constants/role.constant"


@Injectable()
export class AuthService {
  logger: Logger = new Logger(AuthService.name);
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private readonly emailService: EmailService,
    private readonly smsService: SmsService,
    private readonly configService: ConfigService
  ) {}
  async createUser(data: Prisma.UserCreateInput) {
    try {
      // Encrypting Password
      const salt = await bcrypt.genSalt(10);
      data.password = await bcrypt.hash(data.password, salt);
      // Generating Email Otp
      const otp = Math.floor(1000 + Math.random() * 9000);
      data.emailOtp = otp.toString();

      const { email, username,password,emailOtp } = data

      // Create new use
      const user = await this.prisma.user.create({
        data:{email:email.toLowerCase(),password,username:username,emailOtp:emailOtp},
        select: { email: true, createdAt: true, id: true, role: true },
      });

      // Jwt sign payload
      const payload = { email: user.email, id: user.id, role: user.role };

      // Email otp to the user
      const options = {
        from:this.configService.get('EMAIL_USER'),
        to: data.email,
        subject: 'Sukri email verification code',
        text: `You email verification code is ${otp}`,
      };

      const sendOtp = this.emailService.sendMail(options);
      this.logger.log('User created Successfully');
      return {
        statusCode:HttpStatus.CREATED,
        message: 'User registered',
        access_token: this.jwtService.sign(payload),
      };
    } catch (error) {
      // Duplicate error
      if (error?.code === 'P2002') {
        // console.log(error.meta.target)
        // return error
        this.logger.error(`User with given ${error.meta.target[0]} exist`);
        throw new HttpException(
          `User with given ${error.meta.target[0]} exist`,
          HttpStatus.BAD_REQUEST,
        );
      }
      this.logger.error(error.message);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async login(data: LoginDto) {
    try {
      const { username,firebaseToken} = data;
      const validateEmail = (email:string) => {
        return email.match(
          /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        );
      };
      validateEmail(username)
      let user: any;
      if (validateEmail(username)) {
        user = await this.prisma.user.findUnique({
          where: { email: username },
        });
      }

      if (!validateEmail(username)) {
        user = await this.prisma.user.findUnique({
          where: { username: username },
        });
      }
      if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }
      const isPasswordMatching = await bcrypt.compare(
        data.password,
        user.password,
      );
      if (!isPasswordMatching) {
        throw new HttpException(
          'Wrong credentials provided',
          HttpStatus.BAD_REQUEST,
        );
      }
      if(firebaseToken){
        const addToken = await this.prisma.user.update({
          where:{id:user.id},
          data:{firebaseToken:firebaseToken}
        })
      }
      if(!user.janjikuAccNo){
        user.janjikuAccNo =""
      }
      
      delete user.password

      const payload = { email: user.email, id: user.id, role: user.role };
      this.logger.log('User created Successfully');
      return {
        statusCode:HttpStatus.OK,
        message: 'User Logged in',
        data:user,
        access_token: this.jwtService.sign(payload),
      };
    } catch (error) {
      this.logger.error(error);
      throw new HttpException({message:error?.message},HttpStatus.BAD_REQUEST);
    }
  }

  // Confirm email after comparing otp
  async confirmEmail(data:VerifyEmail) {
    try {
      const { email, emailOtp} = data

      // Check User 
      const user = await this.prisma.user.findUnique({
        where: { email: email },
      });

      // If user not found
      if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

      // Check if user email confirmed
      if (user?.emailConfirmed) {
        this.logger.error('Email already confirmed');
        throw new HttpException(
          'Email already confirmed',
          HttpStatus.CONFLICT,
        );
      }

      // if emailOtp matches does not match
      if (user?.emailOtp != emailOtp) {
        throw new HttpException('Wrong code provided', HttpStatus.BAD_REQUEST);
      }

      // update user otp matches
      const updateUser = await this.prisma.user.update({
        where: { email: email },
        data: { emailConfirmed: true },
      });

      this.logger.log('User email confirmed Successfully');
      return {
        statusCode:HttpStatus.OK,
        message: 'Email confirmed Succefully',
      };
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  // Resend email otp code
  async resendCode(where: Prisma.UserWhereUniqueInput) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: where.email },
      });

      if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

      if (user?.emailConfirmed) {
        this.logger.error('Email already confirmed');
        throw new HttpException(
          'Email already confirmed',
          HttpStatus.NOT_FOUND,
        );
      }

      const otp = Math.floor(1000 + Math.random() * 9000);
      const emailOtp = otp.toString();

      const updateUser = await this.prisma.user.update({
        where: { email: where.email },
        data: { emailOtp: emailOtp },
      });

      const options = {
        from:this.configService.get('EMAIL_USER'),
        to: user.email,
        subject: 'Sukri email verification code',
        text: `You email verification code is ${updateUser.emailOtp}`,
      };

      const sendOtp = await this.emailService.sendMail(options);

      this.logger.log('Email code sent Successfully');
      return {
        statusCode:HttpStatus.OK,
        message: 'Email code sent Succefully',
      };
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async addMobile(data:AddMobile) {
    try {
    
      // Check User
      const user = await this.prisma.user.findUnique({
        where: { email: data.email },
      });

      // If user not found
      if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

      // Add Mobile number
      const updateUser = await this.prisma.user.update({
        where: { email: data.email },
        data: { mobile: data.mobile }
      });

      this.smsService.initiatePhoneNumberVerification(updateUser?.mobile)

      return {
        statusCode:HttpStatus.OK,
        message: 'Whatsapp verification code sent Succefully',
      };
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async resendMobileCode(data:Mobile) {
    try {
      const result = await this.smsService.initiatePhoneNumberVerification(data.mobile)
      return {message: 'Code sent to your whatsapp' }
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }


  async confirmMobileCode(data:CheckVerificationCodeDto) {
    try {
      const result = await this.smsService.confirmPhoneNumber(data.mobile,data.code)
      const user = await this.prisma.user.findUnique({
        where:{mobile:data.mobile}
      })

      if(!user){
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

      if (user.mobileConfirmed) {
        this.logger.error('Mobile already confirmed');
        throw new HttpException(
          'Mobile already confirmed',
          HttpStatus.CONFLICT,
        );
      }

      const updateUser = await this.prisma.user.update({
        where:{mobile:data.mobile},
        data:{mobileConfirmed:true}
      })
      return {
        statusCode:HttpStatus.OK,
        message: 'Whatsapp verified Suuccessfully' }
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async forgotPassword(data:ForgotPassword) {
    try {
      const user = await this.prisma.user.findUnique({
        where:{email:data.email}
      })

       // If user not found
       if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

      const deletePrevPasswordResetIfExist = this.prisma.passwordReset.deleteMany(
        {
          where: { userId: user.id },
        },
      );

      const otp = Math.floor(1000 + Math.random() * 9000);
  
      const code = otp.toString()
  
      const createPasswordReset = this.prisma.passwordReset.create({
        data: {
          userId: user.id,
          code,
        },
        select: null,
      });
  
      await this.prisma.$transaction([
        deletePrevPasswordResetIfExist,
        createPasswordReset,
      ]);

  
      const options = {
        from:this.configService.get('EMAIL_USER'),
        to: data.email,
        subject: 'Reset Password',
        html: `<h3>You are receiving this email because you (or someone else) has requested the reset of a password.<h3>
        <h3>Your Password reset code is ${code}</h3>`
      };

      const sendOtp = await this.emailService.sendMail(options);

      return{
        statusCode:HttpStatus.OK,
        message:"Email Sent"
      }

    } catch (error) {
      if(error.code==="P2002"){
        return this.forgotPassword(data)
      }
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async confirmResetPasswordCode(data:VerifyResetPassword){
    try {

      const {email, code} = data
       // Check User 
       const user = await this.prisma.user.findUnique({
        where: { email: email },
      });

      // If user not found
      if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

    const passwordReset = await this.prisma.passwordReset.findUnique({
      where:{userId:user.id}
    })

    if (!passwordReset) {
      this.logger.error('Reset Password code expired .Please try again');
      throw new HttpException(
        'Reset Password code expired.Please try again',
        HttpStatus.BAD_REQUEST,
      );
     }

    if(passwordReset.validUntil < new Date()){
      this.logger.error('Reset Password Request code expired.Please try again');
      throw new HttpException(
        'Reset Password Request code expired.Please try again',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (passwordReset.code != code) {
      this.logger.error('Reset Password code wrong .Please try again');
      throw new HttpException(
        'Reset Password code wrong.Please try again',
        HttpStatus.BAD_REQUEST,
      );
     }

     const deletePrevPasswordResetIfExist = await this.prisma.passwordReset.deleteMany(
      {
        where: { userId: user.id },
      },
    );

    const payload = { email: user.email, id: user.id, role: user.role };

    return {
      statusCode:HttpStatus.OK,
      message: 'User reset password Access token',
      access_token: this.jwtService.sign(payload),
    };
      
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }

  }
  
  async resetPassword(data:ResetPassword,getUser:GetUser) {
    try {
      // Check User
      const user = await this.prisma.user.findUnique({
        where:{id:getUser.userId}
      })

       // If user not found
       if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

       // Encrypting Password
       const salt = await bcrypt.genSalt(10);
       const newPassword = await bcrypt.hash(data.password, salt);
      const updateUser = await this.prisma.user.update({
        where:{id:getUser.userId},
        data:{ password : newPassword}
      })

      return{
        statusCode:HttpStatus.OK,
        message:"Password Updated"
      }

    } catch (error) {
      this.logger.error(error);
      return new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }




  // Admin Login

  


async AdminLogin(data: LoginDto) {
  try {
    const { username,firebaseToken} = data;
    const validateEmail = (email:string) => {
      return email.match(
        /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
    };
    validateEmail(username)
    let user: any;
    if (validateEmail(username)) {
      user = await this.prisma.user.findUnique({
        where: { email: username },
      });
    }

    if (!validateEmail(username)) {
      user = await this.prisma.user.findUnique({
        where: { username: username },
      });
    }
    if (!user) {
      this.logger.error('User Not found');
      throw new HttpException(
        'User with this email does not exist',
        HttpStatus.NOT_FOUND,
      );
    }
    const isPasswordMatching = await bcrypt.compare(
      data.password,
      user.password,
    );
    if (!isPasswordMatching) {
      throw new HttpException(
        'Wrong credentials provided',
        HttpStatus.BAD_REQUEST,
      );
    }
    if (user.role!==ROLE.ADMIN) {
      throw new HttpException(
        'Unauthorised User',
        HttpStatus.UNAUTHORIZED,
      );
    }
    if(firebaseToken){
      const addToken = await this.prisma.user.update({
        where:{id:user.id},
        data:{firebaseToken:firebaseToken}
      })
    }
    if(!user.janjikuAccNo){
      user.janjikuAccNo =""
    }
    
    delete user.password

    const payload = { email: user.email, id: user.id, role: user.role };
    this.logger.log('User created Successfully');
    return {
      statusCode:HttpStatus.OK,
      message: 'Admin Logged in',
      data:user,
      access_token: this.jwtService.sign(payload),
    };
  } catch (error) {
    this.logger.error(error);
    throw new HttpException({message:error?.message},HttpStatus.BAD_REQUEST);
  }
}

}



