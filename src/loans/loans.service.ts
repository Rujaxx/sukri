import { HttpCode, HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { GetUser } from '../users/dto/get-user.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLoanDto } from './dto/create-loan.dto';
import { UpdateLoanDto } from './dto/update-loan.dto';
import { Prisma } from '@prisma/client';
import { Agent } from 'http';

@ApiTags('Loans')
@Injectable()
export class LoansService {
  logger: Logger = new Logger(LoansService.name);
  constructor(private prisma: PrismaService) {}
  async create(getUser: GetUser, data: CreateLoanDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: getUser.userId },
      });

      if (!user) {
        this.logger.error('User Not found');
        throw new HttpException('User does not exist', HttpStatus.NOT_FOUND);
      }

      if (!user.verificationComplete) {
        this.logger.error('User Not verified');
        throw new HttpException(
          'User not verified Please complete the verification process',
          HttpStatus.BAD_REQUEST,
        );
      }

      const lender = await this.prisma.user.findUnique({
        where: { id: data.lenderId },
      });

      if (!lender) {
        this.logger.error('Lender Not found');
        throw new HttpException(
          'User with this janjiku Account number does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

      const loan = await this.prisma.loan.create({
        data: {
          borrowerId: getUser.userId,
          lenderId: lender.id,
          amount: data.amount,
          interest: data.interest,
          period: data.period,
          dateFrom: new Date(data.dateFrom),
          dateTo: new Date(data.dateTo),
          monthlyPayment: data.monthlyPayment,
          interestPaid: data.interestPaid,
          borrowerEsign: data.borrowerEsign,
        },
      });

      const notification = await this.prisma.notification.create({
        data:{
          receiverId: lender.id,
          senderId: getUser.userId,
          title:"New Loan Request",
          body:`You have recieved loan request from ${user.fullName}`,
          loanId:loan.id,
          type: 'loan'
        }
      })

      return {statusCode:HttpStatus.OK,message:"New loan Aggreement Created",data:loan};
    } catch (error) {
      this.logger.error(error.message);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async findUserLoans(getUser: GetUser) {
    try {
      const loans = await this.prisma.user.findMany({
        where: { id: getUser.userId },
        select: { lendedLoans: true, borrowedLoans: true },
      });
      return {statusCode:HttpStatus.OK,message:"myLoans",data:loans};
    } catch (error) {
      this.logger.error(error.message);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async findOne(getUser: GetUser, id: number) {
    try {
      let loan:any = await this.prisma.loan.findUnique({
        where: { id: id },
        include: {
          lender: {
            select: {
              janjikuAccNo: true,
            },
          },
          borrower: {
            select: {
              janjikuAccNo: true,
              fullName:true,
              username:true,
              profileImg:true,
            },
          },
        },
      });

      if (!loan) {
        this.logger.error('loan not found');
        throw new HttpException('loan not found', HttpStatus.NOT_FOUND);
      }

      const borrowerData = await this.borrowerLoans(loan.borrowerId)

      loan.borrower.completedLoans = borrowerData.completed
      loan.borrower.onGoingLoans = borrowerData.onGoing
      loan.borrower.since = borrowerData.since

      const user = await this.prisma.user.findUnique({
        where: { id: getUser.userId },
      });

      if (!user) {
        this.logger.error('User not found');
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      if (
        getUser.userId != loan.borrowerId &&
        getUser.userId != loan.lenderId
      ) {
        this.logger.error('User unauthorized');
        throw new HttpException('User unauthorized', HttpStatus.UNAUTHORIZED);
      }
      return {statusCode:HttpStatus.OK,message:"single loan",data:loan};
    } catch (error) {
      this.logger.error(error.message);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  async acceptLoan(getUser: GetUser, id: number) {
    try {
      const loan = await this.prisma.loan.findUnique({
        where: { id: id },
        include: {
          lender: {
            select: {
              janjikuAccNo: true,
            },
          },
          borrower: {
            select: {
              janjikuAccNo: true,
            },
          },
        },
      });

      
      if (!loan) {
        this.logger.error('loan not found');
        throw new HttpException('loan not found', HttpStatus.NOT_FOUND);
      }


      const user = await this.prisma.user.findUnique({
        where: { id: getUser.userId },
      });

      if (!user) {
        this.logger.error('User not found');
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      if (getUser.userId != loan.lenderId) {
        this.logger.error('User unauthorized');
        throw new HttpException('User unauthorized', HttpStatus.UNAUTHORIZED);
      }

      const updateLoan = await this.prisma.loan.update({
        where:{id:id},
        data:{accepted:true,status:"Active"}
      })

      const notification = await this.prisma.notification.create({
        data:{
          receiverId: loan.borrowerId,
          senderId: getUser.userId,
          title:"Loan Accepted",
          body:`Your loan is accepted by ${user.fullName}`,
          loanId:loan.id,
          type: 'loan'
        }
      })

      return {statusCode:HttpStatus.OK,message:"Loan accepted",data:updateLoan}
      
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST)
    }
  }

  async renegotiate(getUser: GetUser, id: number,data:UpdateLoanDto) {
    try {
      const loan = await this.prisma.loan.findUnique({
        where: { id: id },
        include: {
          lender: {
            select: {
              janjikuAccNo: true,
            },
          },
          borrower: {
            select: {
              janjikuAccNo: true,
            },
          },
        },
      });

      
      if (!loan) {
        this.logger.error('loan not found');
        throw new HttpException('loan not found', HttpStatus.NOT_FOUND);
      }


      const user = await this.prisma.user.findUnique({
        where: { id: getUser.userId },
      });

      if (!user) {
        this.logger.error('User not found');
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      if (getUser.userId != loan.lenderId) {
        this.logger.error('User unauthorized');
        throw new HttpException('User unauthorized', HttpStatus.UNAUTHORIZED);
      }

      const updateLoan = await this.prisma.loan.update({
        where:{id:id},
        data:data
      })

      const notification = await this.prisma.notification.create({
        data:{
          receiverId: loan.borrowerId,
          senderId: getUser.userId,
          title:"Loan renogiate request",
          loanId:loan.id,
          body:`Your loan is accepted by ${user.fullName}`,
          type: 'loan'
        }
      })


      return {statusCode:HttpStatus.OK,message:"Loan updated",data:updateLoan}
      
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST)
    }
  }

  async onGoingLoans(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.LoanWhereUniqueInput;
    where?: Prisma.LoanWhereInput;
    orderBy?: Prisma.LoanOrderByWithRelationInput;
  }) {
    try {
      const { skip, take, cursor,where, orderBy } = params;
      const onGoingLoans = await this.prisma.loan.findMany({
        skip,
        take,
        cursor,
        where,
        orderBy,
        include:{
          borrower:{
            select:{
              username:true,
              fullName:true
            }
          }
        }
      });

      return {statusCode:HttpStatus.OK,message:"OnGoingLoans",data:onGoingLoans}
      
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST)
    }
  }

  async completedLoans(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.LoanWhereUniqueInput;
    where?: Prisma.LoanWhereInput;
    orderBy?: Prisma.LoanOrderByWithRelationInput;
  }) {
    try {
      const { skip, take, cursor,where, orderBy } = params;
      const completedLoans = await this.prisma.loan.findMany({
        skip,
        take,
        cursor,   
        where,
        orderBy,
        include:{
          borrower:{
            select:{
              username:true,
              fullName:true
            }
          }
        }
      });

      return {statusCode:HttpStatus.OK,message:"completedLoans",data:completedLoans}
      
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST)
    }
  }

    async borrowerLoans(borrowerId:any) {
    try {
      const check = await this.prisma.$queryRaw `SELECT AGE("createdAt")::text FROM "public"."User" Where id=${borrowerId} ;`
      const completedLoans = await this.prisma.loan.findMany({
       where:{
         OR:[
          {borrowerId:borrowerId,status:"Complete"},
          {lenderId:borrowerId,status:"Complete"}
        ]
       }
      });

      const onGoingLoans = await this.prisma.loan.findMany({
        where:{
          OR:[
            {borrowerId:borrowerId, status:"Active"},
            {lenderId:borrowerId, status:"Active"}
          ]
        }
       });

       const string = check[0].age
       const sub = string.substring(0,string.length - 12)

      return {completed:completedLoans.length,onGoing:onGoingLoans.length,since:sub}
      
    } catch (error) {
      this.logger.error(error)
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST)
    }
  }


  // remove(id: number) {
  //   return `This action removes a #${id} loan`;
  // }
}
