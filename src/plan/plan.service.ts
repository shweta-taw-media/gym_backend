import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ObjectId } from 'bson';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { UserRole } from '../auth/enums/user-role.enum';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';

@Injectable()
export class PlanService {
  constructor(private readonly prisma: PrismaService) {}

  async create(actor: JwtUser, dto: CreatePlanDto) {
    if (actor.role !== UserRole.GYM_ADMIN) {
      throw new ForbiddenException('Only gym admin can create plans');
    }

    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    const plan = await this.prisma.plan.create({
      data: {
        id: new ObjectId().toHexString(),
        gymId: actor.gymId,
        name: dto.name,
        price: dto.price,
        durationDays: dto.durationDays,
        description: dto.description ?? null,
      },
    });

    return {
      message: 'Plan created successfully',
      plan,
    };
  }

  async findAll(actor: JwtUser) {
    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    const plans = await this.prisma.plan.findMany({
      where: { gymId: actor.gymId },
      orderBy: { createdAt: 'desc' },
    });

    return {
      total: plans.length,
      plans,
    };
  }

  async findOne(actor: JwtUser, planId: string) {
    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    const plan = await this.prisma.plan.findFirst({
      where: {
        id: planId,
        gymId: actor.gymId,
      },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    return plan;
  }

  async update(actor: JwtUser, planId: string, dto: UpdatePlanDto) {
    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    const existingPlan = await this.prisma.plan.findFirst({
      where: {
        id: planId,
        gymId: actor.gymId,
      },
    });

    if (!existingPlan) {
      throw new NotFoundException('Plan not found');
    }

    const updateData: {
      name?: string;
      price?: number;
      durationDays?: number;
      description?: string | null;
    } = {};

    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.price !== undefined) updateData.price = dto.price;
    if (dto.durationDays !== undefined) updateData.durationDays = dto.durationDays;
    if (dto.description !== undefined) updateData.description = dto.description;

    const updatedPlan = await this.prisma.plan.update({
      where: { id: planId },
      data: updateData,
    });

    return {
      message: 'Plan updated successfully',
      plan: updatedPlan,
    };
  }

  async remove(actor: JwtUser, planId: string) {
    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    const existingPlan = await this.prisma.plan.findFirst({
      where: {
        id: planId,
        gymId: actor.gymId,
      },
    });

    if (!existingPlan) {
      throw new NotFoundException('Plan not found');
    }

    await this.prisma.plan.delete({
      where: { id: planId },
    });

    return {
      message: 'Plan deleted successfully',
    };
  }
}
