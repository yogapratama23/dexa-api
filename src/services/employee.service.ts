import { Injectable, NotFoundException, UnprocessableEntityException } from "@nestjs/common";
import { Employee, EmployeeType } from "database/entities/employee.entity";
import { AddEmployeeInput, UpdateEmployeeInput, UpdateHrEmployeeInput } from "dtos/employee.dto";
import { DataSource } from "typeorm";
import { AuthService } from "./auth.service";
import { SupabasePublisherService } from "publishers/supabase.publisher";
import { PUBLISHER_ACTION, PUBLISHER_ROOM_NAME } from "dtos/publisher.dto";

@Injectable()
export class EmployeeService {
    constructor(
        private readonly dataSource: DataSource,
        private readonly authService: AuthService,
        private readonly supabasePublisherService: SupabasePublisherService,
    ) {}
    
    async addEmployee(input: AddEmployeeInput) {
        try {
            const { fullName, email, imageUrl, phoneNumber, password, position } = input;
            const checkEmail = await this.dataSource.getRepository(Employee).findOne({
                where: { email: input.email }
            });

            if (checkEmail) throw new UnprocessableEntityException("Employee with this email already exists");

            const hash = await this.authService.hashPassword(password);

            await this.dataSource.getRepository(Employee).insert({
                fullName,
                email,
                imageUrl,
                phoneNumber,
                password: hash,
                position
            });

            return { message: "Employee added successfully" };
        } catch (e) {
            throw e;
        }
    }

    async getEmployees() {
        try {
            return await this.dataSource.getRepository(Employee).find({
                select: {
                    id: true,
                    fullName: true,
                    position: true,
                    employeeType: true,
                    email: true,
                    phoneNumber: true,
                    imageUrl: true
                }
            });
        } catch (e) {
            throw e;
        }
    }

    async getEmployee(employeId: number) {    
        try {
            return await this.dataSource.getRepository(Employee).findOne({
                where: { id: employeId },
                select: {
                    id: true,
                    fullName: true,
                    position: true,
                    employeeType: true,
                    email: true,
                    phoneNumber: true,
                    imageUrl: true
                }
            });
        } catch (e) {
            throw e;
        }
    }

    async updateEmployee(employeeData: Employee, input: UpdateEmployeeInput) {
        try {
            const id = employeeData.employeeType === EmployeeType.HR ? input.id : employeeData.id;
            const employeeRepository = this.dataSource.getRepository(Employee)

            const checkEmployee = await employeeRepository.findOne({ where: { id } })
            if (!checkEmployee) throw new NotFoundException("Employee not found")

            checkEmployee.phoneNumber = input.phoneNumber;
            checkEmployee.imageUrl = input.imageUrl
                
            if (input.password) {
                const hash = await this.authService.hashPassword(input.password)
                checkEmployee.password = hash;
            }
                    
            await employeeRepository.save(checkEmployee);

            await this.supabasePublisherService.broadcast(PUBLISHER_ROOM_NAME.NEW_LOG_ENTRIES, PUBLISHER_ACTION.CREATE_LOG_ENTRY, {
                ...checkEmployee,
                creator: employeeData.id,
            });

            return {
                success: true
            };
        } catch (e) {
            throw e;
        }
    }

    async updateHrEmployee(employeeData: Employee, input: UpdateHrEmployeeInput) {
        try {
            const id = employeeData.employeeType === EmployeeType.HR ? input.id : employeeData.id;
            const employeeRepository = this.dataSource.getRepository(Employee)

            const checkEmployee = await employeeRepository.findOne({ where: { id } })
            if (!checkEmployee) throw new NotFoundException("Employee not found")
                
            if (input.password) {
                const hash = await this.authService.hashPassword(input.password)
                checkEmployee.password = hash;
            }
            if (input.email) checkEmployee.email = input.email
            if (input.fullName) checkEmployee.fullName = input.fullName;
            if (input.imageUrl) checkEmployee.imageUrl = input.imageUrl;
            if (input.phoneNumber) checkEmployee.phoneNumber = input.phoneNumber;
            if (input.position) checkEmployee.position = input.position;
                    
            await employeeRepository.save(checkEmployee);

            checkEmployee.password = '';

            await this.supabasePublisherService.broadcast(PUBLISHER_ROOM_NAME.NEW_LOG_ENTRIES, PUBLISHER_ACTION.CREATE_LOG_ENTRY, {
                ...checkEmployee,
                creator: employeeData.id,
            });

            await this.supabasePublisherService.broadcast(PUBLISHER_ROOM_NAME.NOTIFICATION_ENTRIES, PUBLISHER_ACTION.UPDATE_EMPLOYEE_PROFILE, {
                fullName: checkEmployee.fullName,
                creator: employeeData.id,
            });

            return {
                success: true
            };
        } catch (e) {
            throw e;
        }
    }
}