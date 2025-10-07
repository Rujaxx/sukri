import {
  IsEmail,
  IsNotEmpty,
  IsString,
  isString,
  Length,
} from 'class-validator';

export class ResetPassword {
  @IsString()
  @Length(5, 20)
  @IsNotEmpty()
  password: string;
}
