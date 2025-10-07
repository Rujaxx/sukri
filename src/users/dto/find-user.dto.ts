import { IsNotEmpty, IsString } from "class-validator";
export class FindByJanjikuAccNo {
    @IsString()
    @IsNotEmpty()
    janjikuAccNo:string;
}