import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { UserRole } from '../auth/enums/user-role.enum';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { MailerService } from '../auth/mailer.service';
import { PrismaService } from '../prisma/prisma.service';
import { SendNotificationDto } from './dto/send-notification.dto';

@Injectable()
export class NotificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailerService: MailerService,
  ) {}

  async sendToMember(actor: JwtUser, dto: SendNotificationDto) {
    this.ensureGymAdmin(actor);

    const member = await this.prisma.user.findFirst({
      where: {
        id: dto.memberId,
        gymId: actor.gymId as string,
        role: UserRole.MEMBER,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    await this.mailerService.sendGenericEmail(member.email, dto.subject, dto.message);

    return {
      message: 'Notification sent successfully',
      to: {
        id: member.id,
        email: member.email,
      },
    };
  }

  async sendExpiryReminders(actor: JwtUser, days: number) {
    this.ensureGymAdmin(actor);

    const safeDays = Number.isNaN(days) || days < 1 ? 7 : days;
    const now = new Date();
    const endRange = new Date();
    endRange.setDate(endRange.getDate() + safeDays);

    const subscriptions = await this.prisma.subscription.findMany({
      where: {
        gymId: actor.gymId as string,
        status: 'ACTIVE',
        endDate: {
          gte: now,
          lte: endRange,
        },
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
            name: true,
          },
        },
      },
    });

    for (const item of subscriptions) {
      const subject = `Plan expiry reminder - ${item.plan.name}`;
      const message = `Hello ${item.member.name}, your plan ${item.plan.name} will expire on ${item.endDate.toDateString()}. Please renew to continue your membership.`;
      await this.mailerService.sendGenericEmail(item.member.email, subject, message);
    }

    return {
      message: 'Expiry reminders sent',
      withinDays: safeDays,
      totalSent: subscriptions.length,
    };
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async markExpiredSubscriptionsDaily() {
    const now = new Date();

    await this.prisma.subscription.updateMany({
      where: {
        status: 'ACTIVE',
        endDate: { lt: now },
      },
      data: {
        status: 'EXPIRED',
      },
    });
  }

  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  async sendSevenDayReminderDaily() {
    const now = new Date();
    const endRange = new Date();
    endRange.setDate(endRange.getDate() + 7);

    const subscriptions = await this.prisma.subscription.findMany({
      where: {
        status: 'ACTIVE',
        endDate: {
          gte: now,
          lte: endRange,
        },
      },
      include: {
        member: {
          select: {
            name: true,
            email: true,
          },
        },
        plan: {
          select: {
            name: true,
          },
        },
      },
    });

    for (const item of subscriptions) {
      const subject = `Reminder: ${item.plan.name} expires soon`;
      const message = `Hello ${item.member.name}, your plan ${item.plan.name} is expiring on ${item.endDate.toDateString()}. Please renew in time.`;
      await this.mailerService.sendGenericEmail(item.member.email, subject, message);
    }
  }

  private ensureGymAdmin(actor: JwtUser) {
    if (actor.role !== UserRole.GYM_ADMIN) {
      throw new ForbiddenException('Only gym admin can send notifications');
    }

    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }
  }
}
