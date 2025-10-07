import {IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class LoginDto {
   
  @IsString()
  @IsNotEmpty()
  @Length(5,20)
  password: string;

  @IsNotEmpty() 
  @IsString()
  @Length(5,20) 
  username: string;

  @IsOptional()
  @IsString() 
  firebaseToken: string;
}
