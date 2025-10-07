import { Type } from 'class-transformer';
import { IsNotEmpty, IsDateString, IsString, IsOptional } from 'class-validator';

export class CreateLoanDto {
  @IsNotEmpty()
  @IsString()
  amount: string;

  @IsNotEmpty()
  @IsString()
  interest: string;

  @IsNotEmpty()
  @IsString()
  period: string;

  @IsNotEmpty()
  @IsDateString()
  dateFrom: string;

  @IsNotEmpty()
  @IsDateString()
  dateTo: string;

  @IsOptional()
  @IsString()
  borrowerEsign: string;

  @IsNotEmpty()
  @IsString()
  monthlyPayment: string;
  
  @IsNotEmpty()
  @IsString()
  interestPaid: string;

  @IsNotEmpty()
  @Type(() => Number)
  lenderId: number;
}
