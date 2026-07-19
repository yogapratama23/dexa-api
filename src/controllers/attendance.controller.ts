import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { Employee, EmployeeType } from "database/entities/employee.entity";
import { EmployeeData } from "decorators/employee.decorator";
import { Roles } from "decorators/role.decorator";
import { RecordAttendanceInput } from "dtos/attendance.dto";
import { AttendanceService } from "services/attendance.service";

@Controller('attendance')
export class AttendanceController {
    constructor(
        private readonly attendanceService: AttendanceService,
    ) {}

    @Post()
    async recordAttendance(@EmployeeData() employeeData: Employee, @Body() body: RecordAttendanceInput) {
        const result = await this.attendanceService.recordAttendance(employeeData.id, body.status);
        return {
            message: "Attendance recorded successfully",
            data: result,
        }
    }

    @Get()
    async getMyAttendance(@EmployeeData() employeeData: Employee, @Query('startDate') startDate: string, @Query('endDate') endDate: string) {
        const result = await this.attendanceService.getMyAttendances(employeeData.id, startDate, endDate);
        return {
            message: "Attendance records retrieved successfully",
            data: result,
        }
    }

    @Get('list')
    @Roles(EmployeeType.HR)
    async getAttendances(@Query('search') search: string, @Query('startDate') startDate: string, @Query('endDate') endDate: string) {
        const result = await this.attendanceService.getAttendances(search, startDate, endDate);
        return {
            message: "Attendance records retrieved successfully",
            data: result,
        }
    }
}