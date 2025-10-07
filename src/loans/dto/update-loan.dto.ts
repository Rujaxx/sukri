import { IsNotEmpty, IsDateString, IsString } from 'class-validator';

export class UpdateLoanDto {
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

  @IsNotEmpty()
  @IsString()
  monthlyPayment: string;
  
  @IsNotEmpty()
  @IsString()
  interestPaid: string;
}
