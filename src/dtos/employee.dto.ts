import { IsEmail, IsNotEmpty, IsOptional } from "class-validator";

export class AddEmployeeInput {
    @IsNotEmpty()
    fullName: string;

    @IsNotEmpty()
    @IsEmail()
    email: string;

    imageUrl?: string;

    @IsNotEmpty()
    position: string;

    @IsNotEmpty()
    phoneNumber: string;

    @IsNotEmpty()
    password: string;
}

export class UpdateEmployeeInput {
    id?: number;
    imageUrl: string;
    phoneNumber: string;
    password?: string;
}

export class UpdateHrEmployeeInput {
    id: number;
    fullName?: string;
    imageUrl?: string;
    position?: string;
    phoneNumber?: string;
    email?: string;
    password?: string;
}
