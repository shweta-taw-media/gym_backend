import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { UserRole } from '../auth/enums/user-role.enum';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async membersSummary(actor: JwtUser) {
    this.ensureGymAdmin(actor);

    const whereMember = {
      gymId: actor.gymId as string,
      role: UserRole.MEMBER,
    };

    const [totalMembers, activeMembers, inactiveMembers] = await Promise.all([
      this.prisma.user.count({ where: whereMember }),
      this.prisma.user.count({ where: { ...whereMember, isActive: true } }),
      this.prisma.user.count({ where: { ...whereMember, isActive: false } }),
    ]);

    return {
      totalMembers,
      activeMembers,
      inactiveMembers,
    };
  }

  async revenueSummary(actor: JwtUser) {
    this.ensureGymAdmin(actor);

    const subscriptions = await this.prisma.subscription.findMany({
      where: { gymId: actor.gymId as string },
      select: {
        status: true,
        endDate: true,
        plan: {
          select: {
            price: true,
          },
        },
      },
    });

    const now = new Date();

    const totalSubscriptions = subscriptions.length;
    const activeSubscriptions = subscriptions.filter(
      (item) => item.status === 'ACTIVE' && item.endDate >= now,
    ).length;
    const expiredSubscriptions = totalSubscriptions - activeSubscriptions;

    const totalRevenue = subscriptions.reduce((sum, item) => sum + item.plan.price, 0);
    const activeRevenue = subscriptions
      .filter((item) => item.status === 'ACTIVE' && item.endDate >= now)
      .reduce((sum, item) => sum + item.plan.price, 0);

    return {
      totalSubscriptions,
      activeSubscriptions,
      expiredSubscriptions,
      totalRevenue,
      activeRevenue,
    };
  }

  async expiringSubscriptions(actor: JwtUser, days: number) {
    this.ensureGymAdmin(actor);

    const safeDays = Number.isNaN(days) || days < 1 ? 7 : days;

    const endRange = new Date();
    endRange.setDate(endRange.getDate() + safeDays);

    const subscriptions = await this.prisma.subscription.findMany({
      where: {
        gymId: actor.gymId as string,
        status: 'ACTIVE',
        endDate: {
          gte: new Date(),
          lte: endRange,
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
      withinDays: safeDays,
      total: subscriptions.length,
      subscriptions,
    };
  }

  private ensureGymAdmin(actor: JwtUser) {
    if (actor.role !== UserRole.GYM_ADMIN) {
      throw new ForbiddenException('Only gym admin can access reports');
    }

    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }
  }
}
