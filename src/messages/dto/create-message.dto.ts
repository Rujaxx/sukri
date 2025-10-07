import { Type } from "class-transformer";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateMessageDto {
    @IsNotEmpty()
    @Type(() => Number)
    receiverId :number

    @IsNotEmpty()
    @Type(() => Number)
    senderId :number

    @IsNotEmpty()
    @IsString()
    text: string
}


