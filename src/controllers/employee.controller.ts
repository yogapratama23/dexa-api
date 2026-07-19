import { Body, Controller, Get, Post } from "@nestjs/common";
import { Employee, EmployeeType } from "database/entities/employee.entity";
import { EmployeeData } from "decorators/employee.decorator";
import { Roles } from "decorators/role.decorator";
import { AddEmployeeInput, UpdateEmployeeInput, UpdateHrEmployeeInput } from "dtos/employee.dto";
import { EmployeeService } from "services/employee.service";

@Controller('employee')
export class EmployeeController {
    constructor(
        private readonly employeeService: EmployeeService
    ) {}

    @Post()
    @Roles(EmployeeType.HR)
    async addEmployee(@Body() body: AddEmployeeInput) {
        const result = await this.employeeService.addEmployee(body);
        return {
            message: result.message
        }
    }

    @Get()
    @Roles(EmployeeType.HR)
    async getEmployees() {
        const result = await this.employeeService.getEmployees();
        return {
            message: "Employees fetched successfully",
            data: result
        }
    }

    @Get('/profile')
    async getProfile(@EmployeeData() employeeData: Employee) {
        const result = await this.employeeService.getEmployee(employeeData.id);
        return {
            message: 'Employee fetched successfully',
            data: result,
        }
    }

    @Post('/update')
    async updateProfile(@EmployeeData() employeeData: Employee, @Body() body: UpdateEmployeeInput) {
        const result = await this.employeeService.updateEmployee(employeeData, body);
        return {
            message: 'Employees data updated successfully',
            data: result,
        }
    }

    @Post('/update-hr')
    async updateHrProfile(@EmployeeData() employeeData: Employee, @Body() body: UpdateHrEmployeeInput) {
        const result = await this.employeeService.updateHrEmployee(employeeData, body);
        return {
            message: 'Employees data updated successfully',
            data: result,
        }
    }
}