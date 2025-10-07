import { IsEmail, IsNotEmpty, IsString} from 'class-validator';

export class VerifyResetPassword {

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  code: string;
}