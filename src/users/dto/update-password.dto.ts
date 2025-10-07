import { IsNotEmpty, Length } from "class-validator";
export class UpdatePassword {
    @Length(5,20)
    @IsNotEmpty()
    old:string;

    @Length(5,20)
    @IsNotEmpty()
    new:string;
}