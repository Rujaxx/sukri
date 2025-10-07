import { IsNotEmpty, IsString } from "class-validator";
export class Esign {
    @IsString()
    @IsNotEmpty()
    esign:string;
}