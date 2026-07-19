import { Injectable } from "@nestjs/common";
import { Attendance, AttendanceStatus } from "database/entities/attendance.entity";
import { Employee } from "database/entities/employee.entity";
import dayjs from "dayjs";
import { DataSource } from "typeorm";

@Injectable()
export class AttendanceService {
    constructor(
        private readonly dataSource: DataSource
    ) {}

    async recordAttendance(employeeId: number, status: AttendanceStatus) {
        try {
            const attendanceRepository = this.dataSource.getRepository(Attendance);
            const attendance = attendanceRepository.create({
                employeeId,
                status,
            });

            await attendanceRepository.save(attendance);
            return attendance;
        } catch (e) {
            throw e;
        }
    }

    async getMyAttendances(employeeId: number, startDate: string, endDate: string) {
        try {
            const now = dayjs().tz();
            const newStartDate = startDate || dayjs().tz().startOf('month').toDate();
            const newEndDate = endDate || now.endOf('day').toDate();

            const attendanceReport = await this.dataSource.createQueryBuilder(Attendance ,"attendance")
                .leftJoinAndMapOne('attendance.employee', Employee, 'employee', 'attendance.employeeId = employee.id')
                .select("DATE(attendance.dateTime)", "date")
                .addSelect(
                    "MIN(CASE WHEN attendance.status = 'in' THEN attendance.dateTime END)",
                    "firstIn"
                )
                .addSelect(
                    "MAX(CASE WHEN attendance.status = 'out' THEN attendance.dateTime END)",
                    "lastOut"
                )
                .where("attendance.employeeId = :employeeId", { employeeId: employeeId })
                .andWhere("attendance.dateTime BETWEEN :startDate AND :endDate", { startDate: newStartDate, endDate: newEndDate })
                .andWhere("attendance.deletedAt IS NULL")
                .groupBy("DATE(attendance.dateTime)")
                .orderBy("DATE(attendance.dateTime)", "DESC")
                .getRawMany();

            return attendanceReport;
        } catch (e) {
            throw e;
        }
    }

    async getAttendances(search: string, startDate: string, endDate: string) {
        try {
            const now = dayjs().tz();
            const newStartDate = startDate || dayjs().tz().startOf('month').toDate();
            const newEndDate = endDate || now.endOf('day').toDate()

            const attendanceReport = await this.dataSource.createQueryBuilder(Attendance ,"attendance")
                .leftJoinAndMapOne('attendance.employee', Employee, 'employee', 'attendance.employeeId = employee.id')
                .select("DATE(attendance.dateTime)", "date")
                .addSelect(
                    "MIN(CASE WHEN attendance.status = 'in' THEN attendance.dateTime END)",
                    "firstIn"
                )
                .addSelect(
                    "MAX(CASE WHEN attendance.status = 'out' THEN attendance.dateTime END)",
                    "lastOut"
                )
                .addSelect('employee.fullName', 'fullName')
                .andWhere("attendance.dateTime BETWEEN :startDate AND :endDate", { startDate: newStartDate, endDate: newEndDate })
                .andWhere("attendance.deletedAt IS NULL")
                .groupBy("DATE(attendance.dateTime)")
                .addGroupBy('employee.fullName')
                .orderBy("DATE(attendance.dateTime)", "DESC")
                .getRawMany();

            return attendanceReport;
        } catch (e) {
            throw e;
        }
    }
}