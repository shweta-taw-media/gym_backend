import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { SubscriptionService } from './subscription.service';

@ApiTags('Subscription')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.GYM_ADMIN)
@Controller('subscription')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Post('create')
  @ApiOperation({ summary: 'Gym admin creates subscription for a member' })
  create(@CurrentUser() user: JwtUser, @Body() dto: CreateSubscriptionDto) {
    return this.subscriptionService.create(user, dto);
  }

  @Get('list')
  @ApiOperation({ summary: 'Gym admin gets all subscriptions' })
  findAll(@CurrentUser() user: JwtUser) {
    return this.subscriptionService.findAll(user);
  }

  @Get('member/:memberId')
  @ApiOperation({ summary: 'Gym admin gets subscriptions for a member' })
  findByMember(@CurrentUser() user: JwtUser, @Param('memberId') memberId: string) {
    return this.subscriptionService.findByMember(user, memberId);
  }

  @Get('active')
  @ApiOperation({ summary: 'Gym admin gets active subscriptions' })
  findActive(@CurrentUser() user: JwtUser) {
    return this.subscriptionService.findActive(user);
  }

  @Patch(':id/expire')
  @ApiOperation({ summary: 'Gym admin marks subscription as expired' })
  expire(@CurrentUser() user: JwtUser, @Param('id') subscriptionId: string) {
    return this.subscriptionService.expire(user, subscriptionId);
  }
}
