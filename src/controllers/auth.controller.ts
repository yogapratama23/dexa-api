import { Body, Controller, Get, HttpCode, HttpStatus, Post, Res } from "@nestjs/common";
import { LoginInput } from "dtos/auth.dto";
import { AuthService } from "services/auth.service";
import type { Response } from 'express';
import { Public } from "decorators/public.decorator";
import { EmployeeData } from "decorators/employee.decorator";
import { Employee } from "database/entities/employee.entity";

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService
    ) {}

    @Public()
    @Post('login')
    async login(@Body() input: LoginInput, @Res() res: Response) {
        const token = await this.authService.login(input);
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
        });
        return res.json({ message: 'Login successful' });
    }

    @Get('me')
    async me(@EmployeeData() employeeData: Employee) {
        const result = await this.authService.me(employeeData.id);
        return {
            message: "Employee data retrieved successfully",
            data: result,
        }
    }

    @Post('logout')
    @HttpCode(HttpStatus.OK)
    async logout(@Res({ passthrough: true }) response: Response) {
        response.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // true in prod, false over local http
            sameSite: 'strict',
            path: '/',
        });

        return { 
            success: true, 
            message: 'Session cleared successfully' 
        };
    }
}