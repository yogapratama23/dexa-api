import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum EmployeeType {
  EMPLOYEE = 'employee',
  HR = 'hr',
}

@Entity({ name: 'employees' })
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'full_name' })
  fullName: string;

  @Column()
  email: string;

  @Column({ name: 'image_url', nullable: true })
  imageUrl: string;

  @Column({ name: 'phone_number' })
  phoneNumber: string;

  @Column({ name: 'position' })
  position: string;

  @Column()
  password: string;

  @Column({
    name: 'employee_type',
    type: 'enum',
    enum: EmployeeType,
    default: EmployeeType.EMPLOYEE,
  })
  employeeType: EmployeeType;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
