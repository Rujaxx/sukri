import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { UpdatePassword } from './dto/update-password.dto';
import { GetUser } from './dto/get-user.dto';
import { PersonalDetails } from './dto/personalDetails.dto';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom, map } from 'rxjs';

@Injectable()
export class UsersService {
  logger: Logger = new Logger(UsersService.name);
  constructor(
    private prisma: PrismaService,
    private httpService: HttpService,
  ) {}

  async profile(getUser:GetUser) {
    try {
      const user = await this.prisma.user.findUnique({
        where: {id:getUser.userId},
        select: {
          id:true,
          email: true,
          username: true,
          fullName: true,
          janjikuAccNo:true,
          lendedLoans: true,
          borrowedLoans: true,
        },
      });
      return {
        statusCode:HttpStatus.OK,
        message:"My Profile",
        data:user
      };
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async updatePassword(getUser: GetUser, data: UpdatePassword) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: getUser.userId },
      });
      if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }
      const isPasswordMatching = await bcrypt.compare(data.old, user.password);
      if (!isPasswordMatching) {
        throw new HttpException(
          'Wrong credentials provided',
          HttpStatus.BAD_REQUEST,
        );
      }

      const salt = await bcrypt.genSalt(10);
      data.new = await bcrypt.hash(data.new, salt);

      const update = await this.prisma.user.update({
        where: { id: getUser.userId },
        data: { password: data.new },
      });
      return {
        statusCode:HttpStatus.OK,
        message:"updated successfully"
      };
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async addEsign(userId: number, esign: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

      await this.prisma.user.update({
        where: { id: userId },
        data: { esign: esign },
      });

      return {
        statusCode:HttpStatus.OK,
        message:"updated successfully"
      };
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async addProfileImage(userId: number, profileImg: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

      await this.prisma.user.update({
        where: { id: userId },
        data: { profileImg: profileImg },
      });

      return {
        statusCode:HttpStatus.OK,
        message:"updated successfully"
      };
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async addPersonal(getUser: GetUser, data: PersonalDetails) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: getUser.userId },
      });
      if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

      const update = await this.prisma.user.update({
        where: { id: getUser.userId },
        data: {
          fullName: data.fullName,
          dateOfBirth: new Date(data.dateOfBirth),
          country: data.country,
        },
      });
      return {
        statusCode:HttpStatus.OK,
        message:"updated successfully",
        data :update
      };
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async generateJanjiKuAccNo(getUser: GetUser) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: getUser.userId },
      });
      if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

      const response = this.httpService
        .get(`https://restcountries.com/v3.1/name/${user.country}?fullText=true`)
        .pipe(map((res) => res.data));

      const res = await lastValueFrom(response);

      const random = Math.floor(1000 + Math.random() * 9000);
      const accNo = random.toString();
      const final = Math.floor(100 + Math.random() * 900);
      // const users = await this.prisma.user.findMany({
      //   where: { verificationComplete: true },
      // });

      // let l = users.length;
      //   let n = '';
      //   if (l < 10000) {
      //     n += '1';
      //   }
      //   if (l >= 10000 && l < 100000) {
      //     let cal = parseInt(l.toString().substring(0, 1)) + 1;
      //     n += cal;
      //   }
      //   if (l >= 100000 && l < 1000000) {
      //     let cal = parseInt(l.toString().substring(0, 2)) + 1;
      //     n += cal;
      //   }
      //   if (l >= 1000000 && l < 10000000) {
      //     let cal = parseInt(l.toString().substring(0, 3)) + 1;
      //     n += cal;
      //   }
      //   if (l >= 10000000 && l < 100000000) {
      //     let cal = parseInt(l.toString().substring(0, 4)) + 1;
      //     n += cal;
      //   }
      //   let final = '';
      //   if (n.length === 1) {
      //     final = '00' + n;
      //   }
      //   if (n.length === 2) {
      //     final = '0' + n;
      //   }
      //   if (n.length > 2) {
      //     final = n;
      //   }      
      const janjiKuAccNo = `JK-${res[0].cca2}-${final}-${accNo}`;
      const checkUniq = await this.prisma.user.findUnique({
        where:{ janjikuAccNo: janjiKuAccNo}
      })
      if(checkUniq){
        return await this.generateJanjiKuAccNo(getUser)
      }
      return janjiKuAccNo;
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async addJanjiKuAccNo(getUser: GetUser) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: getUser.userId},
      });
      if (!user) {
        this.logger.error('User Not found');
        throw new HttpException(
          'User with this email does not exist',
          HttpStatus.NOT_FOUND,
        );
      }
      if (!user.verificationComplete) {
        this.logger.error('User Not verified');
        throw new HttpException(
          'User not verified Please complete the verification process',
          HttpStatus.NOT_FOUND,
        );
      }

      if (user.janjikuAccNo) {
        this.logger.error('User already has a Janji here');
        return {
          janjikuAccNo: user.janjikuAccNo,
          username: user.username
        }
      }

      const accNo = await this.generateJanjiKuAccNo(getUser)

      const update = await this.prisma.user.update({
        where: { id: getUser.userId },
        data: {
          janjikuAccNo:accNo
        },
        select:{
          janjikuAccNo:true,username:true
        }
      });
      return {
        statusCode:HttpStatus.OK,
        message:"Your janjiKu account no.",
        data:update};
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async getOneUser(getUser:GetUser,id:number){
    try {
      const user = await this.prisma.user.findUnique({
        where:{ 
          id:id
        }
      })
      if(!user){
        this.logger.error('user with given id not found')
        throw new HttpException('User not found', HttpStatus.NOT_FOUND)
      }

      return {
        statusCode:HttpStatus.OK,
        message:"User found",
        data:user
      };
      
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async getOneByJanjikuAccNo(getUser:GetUser,field:string){
    try {
      const user = await this.prisma.user.findUnique({
        where:{ 
          janjikuAccNo:field
        }
      })
      if(!user){
        this.logger.error('user with given id not found')
        throw new HttpException('User not found', HttpStatus.NOT_FOUND)
      }

      return {
        statusCode:HttpStatus.OK,
        message:"User found",
        data:user
      };
      
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

}
