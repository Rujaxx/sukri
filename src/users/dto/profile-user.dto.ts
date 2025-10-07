import { IsNotEmpty, IsString } from "class-validator";
export class ProfileImg {
    @IsString()
    @IsNotEmpty()
    profileImg:string;
}