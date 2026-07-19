import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeController } from 'controllers/employee.controller';
import { EmployeeService } from 'services/employee.service';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from 'services/auth.service';
import { AuthController } from 'controllers/auth.controller';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from 'guards/auth.guard';
import { RolesGuard } from 'guards/role.guard';
import { AttendanceController } from 'controllers/attendance.controller';
import { AttendanceService } from 'services/attendance.service';
import { MinioService } from 'services/minio.service';
import { MinioController } from 'controllers/minio.controller';
import { Attendance } from 'database/entities/attendance.entity';
import { Employee } from 'database/entities/employee.entity';
import { ActionLog } from 'database/log-db-entities/action-log.entity';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabasePublisherService } from 'publishers/supabase.publisher';
import { SupabaseLogSubscriber } from 'subscribers/supabase-log.subscriber';
import { ActionLogService } from 'services/action-log.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT!),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [
        Attendance, Employee,
      ],
      synchronize: process.env.NODE_ENV === 'development',
      timezone: 'Z',
      logging: process.env.NODE_ENV === 'development',
    }),
    TypeOrmModule.forRoot({
      name: 'log_db',
      type: 'mysql',
      host: process.env.LOG_DB_HOST,
      port: parseInt(process.env.LOG_DB_PORT!),
      username: process.env.LOG_DB_USER,
      password: process.env.LOG_DB_PASSWORD,
      database: process.env.LOG_DB_NAME,
      entities: [ActionLog],
      synchronize: process.env.NODE_ENV === 'development',
      timezone: 'Z',
      logging: process.env.NODE_ENV === 'development',
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
    }),
  ],
  controllers: [
    AppController,
    AuthController,
    EmployeeController,
    AttendanceController,
    MinioController,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    AppService,
    AuthService,
    EmployeeService,
    AttendanceService,
    MinioService,
    {
      provide: 'SUPABASE_CLIENT',
      useFactory: (): SupabaseClient => {
        const url = process.env.SUPABASE_URL;
        const serviceKey = process.env.SUPABASE_SECRET_KEY;

        if (!url || !serviceKey) {
          throw new Error('Missing Supabase Environment Variables in .env');
        }

        return createClient(url, serviceKey, {
          auth: {
            persistSession: false,
          },
        });
      },
    },
    SupabasePublisherService,
    SupabaseLogSubscriber,
    ActionLogService,
  ]
})
export class AppModule {}
