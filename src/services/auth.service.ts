import { Injectable, NotFoundException, UnprocessableEntityException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { LoginInput } from "dtos/auth.dto";
import { DataSource } from "typeorm";

@Injectable()
export class AuthService {
    constructor(
        private readonly JwtService: JwtService,
        private readonly dataSource: DataSource,
    ) {}

    async hashPassword(password: string): Promise<string> {
        const salt = await bcrypt.genSalt();
        const hash = await bcrypt.hash(password, salt);
        return hash;
    }

    async login(input: LoginInput) {
        try {
            const { username, password } = input;
            const employee = await this.dataSource.getRepository("Employee").findOne({
                where: [{ email: username }, { phoneNumber: username }],
            });

            if (!employee) throw new UnprocessableEntityException("Invalid credentials");

            const isMatch = await bcrypt.compare(password, employee.password);
            if (!isMatch) throw new UnprocessableEntityException("Invalid credentials");

            const token = this.JwtService.sign({ id: employee.id });
            return token;
        } catch (e) {
            throw e;
        }
    }

    async me(employeeId: number) {
        const employee = await this.dataSource.getRepository("Employee").findOne({
            where: { id: employeeId },
            select: {
                id: true,
                fullName: true,
                imageUrl: true,
            }
        });
        if (!employee) throw new NotFoundException("Employee not found");
        return employee;
    }
}