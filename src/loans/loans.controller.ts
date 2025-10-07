import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Logger,
  HttpException,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { LoansService } from './loans.service';
import { CreateLoanDto } from './dto/create-loan.dto';
import { UpdateLoanDto } from './dto/update-loan.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../users/dto/get-user.dto';
import { User } from '../users/decorators/user.decorator';
import { PaginationParams } from './dto/pagination-params.dto';

@ApiTags("Loans")
@Controller('loans')
export class LoansController {
  logger: Logger = new Logger(LoansController.name);
  constructor(private readonly loansService: LoansService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@User() getUser: GetUser, @Body() createLoanDto: CreateLoanDto) {
    try {
      return await this.loansService.create(getUser, createLoanDto);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('myloans')
  async getMyLoans(@User() getUser: GetUser) {
    try {
      return await this.loansService.findUserLoans(getUser);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('myloans/completedLoans')
  async copmletedLoans(@User() getUser: GetUser,@Query() { skip, take }: PaginationParams) {
    try {
      return await this.loansService.completedLoans({
        take:take,
        skip:skip,
        where: { OR: [
        { borrowerId: getUser.userId, status:"Complete" },
        { lenderId: getUser.userId, status:"Complete"}
        ]}});
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('myloans/onGoingLoans')
  async onGoingLoans(@User() getUser: GetUser,@Query() { skip, take }: PaginationParams) {
    try {
      return await this.loansService.onGoingLoans({
        take:take,
        skip:skip,
        where: { OR: [
        { borrowerId: getUser.userId, status:"Active" },
        { lenderId: getUser.userId, status:"Active"}
        ]}});
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('myloans/:id')
  async findOne(@Param('id') id: string,@User() getUser: GetUser) {
    try {
      return await this.loansService.findOne(getUser, +id);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('myloans/acceptLoan/:id')
  async update(@User() getUser: GetUser,@Param('id') id: string) {
    try {
      return await this.loansService.acceptLoan(getUser,+id);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('myloans/renegotiate/:id')
  async renegotiate(@User() getUser: GetUser,@Param('id') id: string,@Body() updateLoan:UpdateLoanDto) {
    try {
      return await this.loansService.renegotiate(getUser,+id,updateLoan);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }
}
