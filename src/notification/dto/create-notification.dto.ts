import { Type } from "class-transformer";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateNotificationDto {

    @IsNotEmpty()
    @IsString()
    title:string

    @IsNotEmpty()
    @IsString()
    body:string

    @IsOptional()
    @Type(() => Number)
    loanId:number

    @IsNotEmpty()
    @Type(() => Number)
    receiverId:number
}
