import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserRole as PrismaUserRole } from '../../node_modules/.prisma/client';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ObjectId } from 'bson';
import { createHash, randomBytes } from 'crypto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { CreateGymAdminDto } from './dto/create-gym-admin.dto';
import { CreateMemberDto } from './dto/create-member.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UserRole } from './enums/user-role.enum';
import type { JwtUser } from './interfaces/jwt-user.interface';
import { MailerService } from './mailer.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailerService: MailerService,
    private readonly prisma: PrismaService,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: loginDto.email } });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (loginDto.role && loginDto.role !== user.role) {
      throw new UnauthorizedException('Role does not match this account');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload: JwtUser = {
      sub: user.id,
      email: user.email,
      role: user.role as UserRole,
      gymId: user.gymId,
      name: user.name,
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        gymId: user.gymId,
      },
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });

    if (!user) {
      return {
        message: 'If the email exists in our system, a reset link has been sent.',
      };
    }

    const rawToken = randomBytes(32).toString('hex');
    const hashedToken = createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: hashedToken,
        passwordResetTokenExpiresAt: expiresAt,
      },
    });

    const resetBaseUrl = this.configService.get<string>(
      'RESET_PASSWORD_URL',
      'http://localhost:4200/reset-password',
    );
    const resetUrl = `${resetBaseUrl}?token=${encodeURIComponent(rawToken)}&email=${encodeURIComponent(user.email)}`;

    await this.mailerService.sendPasswordResetEmail(user.email, user.name, resetUrl);

    return {
      message: 'If the email exists in our system, a reset link has been sent.',
    };
  }

  async resetPassword(authorization: string | undefined, dto: ResetPasswordDto) {
    if (dto.newPassword !== dto.confirmPassword) {
      throw new BadRequestException('New password and confirm password do not match');
    }

    if (!authorization || !authorization.startsWith('Bearer ')) {
      throw new BadRequestException('Authorization bearer token is required');
    }

    const rawToken = authorization.replace('Bearer ', '').trim();
    if (!rawToken) {
      throw new BadRequestException('Authorization bearer token is required');
    }

    const hashedToken = createHash('sha256').update(rawToken).digest('hex');

    const user = await this.prisma.user.findFirst({
      where: {
        passwordResetToken: hashedToken,
        passwordResetTokenExpiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      throw new BadRequestException('Reset token is invalid or expired');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: await bcrypt.hash(dto.newPassword, 10),
        passwordResetToken: null,
        passwordResetTokenExpiresAt: null,
      },
    });

    return {
      message: 'Password reset successfully',
    };
  }

  async createGymAdmin(actor: JwtUser, dto: CreateGymAdminDto) {
    if (actor.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Only super admin can create gym admin');
    }

    const emailExists = await this.prisma.user.findUnique({ where: { email: dto.adminEmail } });
    if (emailExists) {
      throw new BadRequestException('Gym admin email already exists');
    }

    const gymEmailExists = await this.prisma.gym.findUnique({ where: { email: dto.gymEmail } });
    if (gymEmailExists) {
      throw new BadRequestException('Gym email already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.adminPassword, 10);

    const created = await this.prisma.$transaction(async (tx) => {
      const savedGym = await tx.gym.create({
        data: {
          id: new ObjectId().toHexString(),
          name: dto.gymName,
          email: dto.gymEmail,
          phone: dto.gymPhone ?? null,
          address: dto.gymAddress ?? null,
          logoUrl: null,
        },
      });

      const savedGymAdmin = await tx.user.create({
        data: {
          id: new ObjectId().toHexString(),
          name: dto.adminName,
          email: dto.adminEmail,
          password: hashedPassword,
          role: PrismaUserRole.GYM_ADMIN,
          gymId: savedGym.id,
          phone: dto.gymPhone ?? null,
          isActive: true,
        },
      });

      return { savedGym, savedGymAdmin };
    });

    const { savedGym, savedGymAdmin } = created;

    const gymAdminPayload: JwtUser = {
      sub: savedGymAdmin.id,
      email: savedGymAdmin.email,
      role: savedGymAdmin.role as UserRole,
      gymId: savedGymAdmin.gymId,
      name: savedGymAdmin.name,
    };

    const gymAdminAccessToken = await this.jwtService.signAsync(gymAdminPayload);

    return {
      message: 'Gym and gym admin created successfully',
      gym: {
        id: savedGym.id,
        name: savedGym.name,
        email: savedGym.email,
      },
      gymAdmin: {
        id: savedGymAdmin.id,
        name: savedGymAdmin.name,
        email: savedGymAdmin.email,
        role: savedGymAdmin.role,
        gymId: savedGymAdmin.gymId,
      },
      gymAdminAccessToken,
    };
  }

  async createMember(actor: JwtUser, dto: CreateMemberDto) {
    if (actor.role !== UserRole.GYM_ADMIN) {
      throw new ForbiddenException('Only gym admin can create members');
    }

    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    const emailExists = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (emailExists) {
      throw new BadRequestException('Member email already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const savedMember = await this.prisma.user.create({
      data: {
        id: new ObjectId().toHexString(),
        name: dto.name,
        email: dto.email,
        password: hashedPassword,
        role: PrismaUserRole.MEMBER,
        gymId: actor.gymId,
        phone: dto.phone ?? null,
        isActive: true,
      },
    });

    return {
      message: 'Member created successfully',
      member: {
        id: savedMember.id,
        name: savedMember.name,
        email: savedMember.email,
        role: savedMember.role,
        gymId: savedMember.gymId,
      },
    };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      gymId: user.gymId,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  }
}
