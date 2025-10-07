import { IsEmail, IsNotEmpty, IsString, Length, min, validate } from 'class-validator';

export class CreateAuthDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @Length(5,20)
  password: string;

  @IsString()
  @IsNotEmpty()
  @Length(5) 
  username: string;
}
