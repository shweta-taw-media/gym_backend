import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { ReportsService } from './reports.service';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.GYM_ADMIN)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('members-summary')
  @ApiOperation({ summary: 'Gym admin gets members summary report' })
  membersSummary(@CurrentUser() user: JwtUser) {
    return this.reportsService.membersSummary(user);
  }

  @Get('revenue-summary')
  @ApiOperation({ summary: 'Gym admin gets revenue summary report' })
  revenueSummary(@CurrentUser() user: JwtUser) {
    return this.reportsService.revenueSummary(user);
  }

  @Get('expiring-subscriptions')
  @ApiQuery({ name: 'days', required: false, example: 7 })
  @ApiOperation({ summary: 'Gym admin gets expiring subscriptions report' })
  expiringSubscriptions(@CurrentUser() user: JwtUser, @Query('days') days?: string) {
    return this.reportsService.expiringSubscriptions(user, Number(days ?? 7));
  }
}
