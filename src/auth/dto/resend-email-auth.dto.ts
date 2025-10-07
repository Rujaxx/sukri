import { IsEmail, IsNotEmpty} from 'class-validator';

export class ResendEmailOtp {
  @IsNotEmpty()
  @IsEmail()
  email: string;
}
