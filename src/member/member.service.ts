import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole as PrismaUserRole } from '../../node_modules/.prisma/client';
import * as bcrypt from 'bcrypt';
import { ObjectId } from 'bson';
import { UserRole } from '../auth/enums/user-role.enum';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberStatusDto } from './dto/update-member-status.dto';
import { UpdateMemberDto } from './dto/update-member.dto';

@Injectable()
export class MemberService {
  constructor(private readonly prisma: PrismaService) {}

  async create(actor: JwtUser, dto: CreateMemberDto) {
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

    const member = await this.prisma.user.create({
      data: {
        id: new ObjectId().toHexString(),
        name: dto.name,
        email: dto.email,
        password: await bcrypt.hash(dto.password, 10),
        role: PrismaUserRole.MEMBER,
        gymId: actor.gymId,
        phone: dto.phone ?? null,
        isActive: true,
      },
    });

    return {
      message: 'Member created successfully',
      member: {
        id: member.id,
        name: member.name,
        email: member.email,
        role: member.role,
        gymId: member.gymId,
      },
    };
  }

  async findAll(actor: JwtUser) {
    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    const members = await this.prisma.user.findMany({
      where: {
        gymId: actor.gymId,
        role: PrismaUserRole.MEMBER,
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        gymId: true,
        isActive: true,
        createdAt: true,
      },
    });

    return {
      total: members.length,
      members,
    };
  }

  async findOne(actor: JwtUser, memberId: string) {
    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    const member = await this.prisma.user.findFirst({
      where: {
        id: memberId,
        gymId: actor.gymId,
        role: PrismaUserRole.MEMBER,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        gymId: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    return member;
  }

  async update(actor: JwtUser, memberId: string, dto: UpdateMemberDto) {
    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    const existingMember = await this.prisma.user.findFirst({
      where: {
        id: memberId,
        gymId: actor.gymId,
        role: PrismaUserRole.MEMBER,
      },
    });

    if (!existingMember) {
      throw new NotFoundException('Member not found');
    }

    if (dto.email && dto.email !== existingMember.email) {
      const emailExists = await this.prisma.user.findUnique({ where: { email: dto.email } });
      if (emailExists) {
        throw new BadRequestException('Member email already exists');
      }
    }

    const data: {
      name?: string;
      email?: string;
      password?: string;
      phone?: string | null;
    } = {};

    if (dto.name !== undefined) data.name = dto.name;
    if (dto.email !== undefined) data.email = dto.email;
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.password !== undefined) data.password = await bcrypt.hash(dto.password, 10);

    const updatedMember = await this.prisma.user.update({
      where: { id: memberId },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        gymId: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return {
      message: 'Member updated successfully',
      member: updatedMember,
    };
  }

  async updateStatus(actor: JwtUser, memberId: string, dto: UpdateMemberStatusDto) {
    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    const existingMember = await this.prisma.user.findFirst({
      where: {
        id: memberId,
        gymId: actor.gymId,
        role: PrismaUserRole.MEMBER,
      },
    });

    if (!existingMember) {
      throw new NotFoundException('Member not found');
    }

    const member = await this.prisma.user.update({
      where: { id: memberId },
      data: { isActive: dto.isActive },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return {
      message: 'Member status updated successfully',
      member,
    };
  }

  async getDashboard(actor: JwtUser) {
    if (actor.role !== UserRole.MEMBER) {
      throw new ForbiddenException('Only member can access dashboard');
    }

    const member = await this.prisma.user.findUnique({
      where: { id: actor.sub },
      select: {
        id: true,
        name: true,
        email: true,
        gymId: true,
        isActive: true,
      },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    const activeSubscription = await this.prisma.subscription.findFirst({
      where: {
        memberId: actor.sub,
        status: 'ACTIVE',
        endDate: {
          gte: new Date(),
        },
      },
      orderBy: { endDate: 'asc' },
      include: {
        plan: {
          select: {
            id: true,
            name: true,
            price: true,
            durationDays: true,
            description: true,
          },
        },
      },
    });

    return {
      member,
      activePlan: activeSubscription
        ? {
            subscriptionId: activeSubscription.id,
            startDate: activeSubscription.startDate,
            endDate: activeSubscription.endDate,
            status: activeSubscription.status,
            plan: activeSubscription.plan,
          }
        : null,
    };
  }
}
