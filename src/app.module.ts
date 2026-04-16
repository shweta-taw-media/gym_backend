import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import * as Joi from 'joi';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { GymModule } from './gym/gym.module';
import { MemberModule } from './member/member.module';
import { NotificationModule } from './notification/notification.module';
import { PlanModule } from './plan/plan.module';
import { ServiceModule } from './service/service.module';
import { ReportsModule } from './reports/reports.module';
import { SubscriptionModule } from './subscription/subscription.module';
import { PrismaModule } from './prisma/prisma.module';
import { UploadModule } from './upload/upload.module';

const isTestEnv = process.env.NODE_ENV === 'test';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
        PORT: Joi.number().default(3000),
        DB_HOST: Joi.string().default('localhost'),
        DB_PORT: Joi.number().default(5432),
        DB_USERNAME: Joi.string().default('postgres'),
        DB_PASSWORD: Joi.string().allow('').default('postgres'),
        DB_NAME: Joi.string().default('gym_management'),
        DB_SSL: Joi.boolean().default(false),
        DB_SYNCHRONIZE: Joi.boolean().default(false),
        DB_LOGGING: Joi.boolean().default(false),
        DATABASE_URL: Joi.string().required(),
        JWT_SECRET: Joi.string().min(16).default('change-me-super-secret-key'),
        SMTP_HOST: Joi.string().allow('').default(''),
        SMTP_PORT: Joi.number().default(587),
        SMTP_SECURE: Joi.boolean().default(false),
        SMTP_USER: Joi.string().allow('').default(''),
        SMTP_PASS: Joi.string().allow('').default(''),
        SMTP_FROM: Joi.string().allow('').default('no-reply@gym-management.local'),
        RESET_PASSWORD_URL: Joi.string().allow('').default('http://localhost:4200/reset-password'),
        CLOUDINARY_CLOUD_NAME: Joi.string().allow('').default(''),
        CLOUDINARY_API_KEY: Joi.string().allow('').default(''),
        CLOUDINARY_API_SECRET: Joi.string().allow('').default(''),
        SUPER_ADMIN_NAME: Joi.string().default('Super Admin'),
        SUPER_ADMIN_EMAIL: Joi.string().email().default('superadmin@gym.com'),
        SUPER_ADMIN_PASSWORD: Joi.string().min(6).default('SuperAdmin@123'),
      }),
    }),
    ScheduleModule.forRoot(),
    ...(isTestEnv
      ? []
      : [
          PrismaModule,
          AuthModule,
          GymModule,
          MemberModule,
          NotificationModule,
          PlanModule,
          ServiceModule,
          SubscriptionModule,
          ReportsModule,
          UploadModule,
        ]),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
