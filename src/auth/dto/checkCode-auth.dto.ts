import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class CheckVerificationCodeDto {
    @IsString()
    @IsNotEmpty()
    @Matches(/^\+[1-9]\d{1,14}$/)
    mobile: string;

    @IsString()
    @IsNotEmpty()
    code: string;
}
