import { Body, Controller, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { SendNotificationDto } from './dto/send-notification.dto';
import { NotificationService } from './notification.service';

@ApiTags('Notification')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.GYM_ADMIN)
@Controller('notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('send')
  @ApiOperation({ summary: 'Gym admin sends notification to a member' })
  send(@CurrentUser() user: JwtUser, @Body() dto: SendNotificationDto) {
    return this.notificationService.sendToMember(user, dto);
  }

  @Post('send-expiry-reminders')
  @ApiQuery({ name: 'days', required: false, example: 7 })
  @ApiOperation({ summary: 'Gym admin sends plan expiry reminders' })
  sendExpiryReminders(@CurrentUser() user: JwtUser, @Query('days') days?: string) {
    return this.notificationService.sendExpiryReminders(user, Number(days ?? 7));
  }
}
