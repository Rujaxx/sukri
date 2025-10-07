import { IsDateString, IsNotEmpty, IsOptional } from "class-validator";

export class PersonalDetails {
    @IsNotEmpty()
    fullName:string;
    
    @IsNotEmpty()
    @IsDateString()
    dateOfBirth:string;

    @IsNotEmpty()
    country:string;

    @IsOptional()
    esign:string;
}