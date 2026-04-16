import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ObjectId } from 'bson';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { UserRole } from '../auth/enums/user-role.enum';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';

const SUBSCRIPTION_STATUS = {
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED',
} as const;

type SubscriptionStatus = (typeof SUBSCRIPTION_STATUS)[keyof typeof SUBSCRIPTION_STATUS];

@Injectable()
export class SubscriptionService {
  constructor(private readonly prisma: PrismaService) {}

  async create(actor: JwtUser, dto: CreateSubscriptionDto) {
    if (actor.role !== UserRole.GYM_ADMIN) {
      throw new ForbiddenException('Only gym admin can create subscriptions');
    }

    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    const member = await this.prisma.user.findFirst({
      where: {
        id: dto.memberId,
        gymId: actor.gymId,
        role: UserRole.MEMBER,
      },
      select: { id: true },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    const plan = await this.prisma.plan.findFirst({
      where: {
        id: dto.planId,
        gymId: actor.gymId,
      },
      select: {
        id: true,
        durationDays: true,
      },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    const startDate = dto.startDate ? new Date(dto.startDate) : new Date();
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + plan.durationDays);

    const subscription = await this.prisma.subscription.create({
      data: {
        id: new ObjectId().toHexString(),
        gymId: actor.gymId,
        memberId: dto.memberId,
        planId: dto.planId,
        startDate,
        endDate,
        status: SUBSCRIPTION_STATUS.ACTIVE,
      },
      include: {
        member: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        plan: {
          select: {
            id: true,
            name: true,
            price: true,
            durationDays: true,
          },
        },
      },
    });

    return {
      message: 'Subscription created successfully',
      subscription,
    };
  }

  async findAll(actor: JwtUser) {
    this.ensureGymAdmin(actor);

    const subscriptions = await this.prisma.subscription.findMany({
      where: { gymId: actor.gymId as string },
      orderBy: { createdAt: 'desc' },
      include: {
        member: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        plan: {
          select: {
            id: true,
            name: true,
            price: true,
            durationDays: true,
          },
        },
      },
    });

    return {
      total: subscriptions.length,
      subscriptions,
    };
  }

  async findByMember(actor: JwtUser, memberId: string) {
    this.ensureGymAdmin(actor);

    const subscriptions = await this.prisma.subscription.findMany({
      where: {
        gymId: actor.gymId as string,
        memberId,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        plan: {
          select: {
            id: true,
            name: true,
            price: true,
            durationDays: true,
          },
        },
      },
    });

    return {
      total: subscriptions.length,
      subscriptions,
    };
  }

  async findActive(actor: JwtUser) {
    this.ensureGymAdmin(actor);

    const subscriptions = await this.prisma.subscription.findMany({
      where: {
        gymId: actor.gymId as string,
        status: SUBSCRIPTION_STATUS.ACTIVE,
        endDate: {
          gte: new Date(),
        },
      },
      orderBy: { endDate: 'asc' },
      include: {
        member: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        plan: {
          select: {
            id: true,
            name: true,
            price: true,
            durationDays: true,
          },
        },
      },
    });

    return {
      total: subscriptions.length,
      subscriptions,
    };
  }

  async expire(actor: JwtUser, subscriptionId: string) {
    this.ensureGymAdmin(actor);

    const existing = await this.prisma.subscription.findFirst({
      where: {
        id: subscriptionId,
        gymId: actor.gymId as string,
      },
    });

    if (!existing) {
      throw new NotFoundException('Subscription not found');
    }

    const subscription = await this.prisma.subscription.update({
      where: { id: subscriptionId },
      data: {
        status: SUBSCRIPTION_STATUS.EXPIRED as SubscriptionStatus,
      },
    });

    return {
      message: 'Subscription marked as expired',
      subscription,
    };
  }

  private ensureGymAdmin(actor: JwtUser) {
    if (actor.role !== UserRole.GYM_ADMIN) {
      throw new ForbiddenException('Only gym admin can access subscriptions');
    }

    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }
  }
}
