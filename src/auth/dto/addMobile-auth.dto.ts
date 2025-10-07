import { IsEmail, IsNotEmpty, IsString, Matches} from 'class-validator';

export class AddMobile {
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^\+[1-9]\d{1,14}$/)
  mobile: string;
}
