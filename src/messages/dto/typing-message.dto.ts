import { Type } from "class-transformer";
import { IsNotEmpty, IsString } from "class-validator";

export class TypingMessage {
    @IsNotEmpty()
    @Type(() => Number)
    receiverId :number

    @IsNotEmpty()
    @Type(() => Number)
    senderId :number
}


