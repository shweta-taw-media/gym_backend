import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { UserRole as PrismaUserRole } from '../../node_modules/.prisma/client';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { ObjectId } from 'bson';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SuperAdminSeederService implements OnModuleInit {
  private readonly logger = new Logger(SuperAdminSeederService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async onModuleInit(): Promise<void> {
    const email = this.configService.get<string>('SUPER_ADMIN_EMAIL', 'superadmin@gym.com');
    const password = this.configService.get<string>('SUPER_ADMIN_PASSWORD', 'SuperAdmin@123');
    const name = this.configService.get<string>('SUPER_ADMIN_NAME', 'Super Admin');

    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await this.prisma.user.create({
      data: {
        id: new ObjectId().toHexString(),
        name,
        email,
        password: hashedPassword,
        role: PrismaUserRole.SUPER_ADMIN,
        gymId: null,
        phone: null,
        isActive: true,
      },
    });
    this.logger.log('Super admin seeded from environment variables.');
  }
}
