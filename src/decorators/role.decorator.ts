
import { SetMetadata } from '@nestjs/common';
import { EmployeeType } from 'database/entities/employee.entity';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: EmployeeType[]) => SetMetadata(ROLES_KEY, roles);
