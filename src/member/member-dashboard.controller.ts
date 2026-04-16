import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { MemberService } from './member.service';

@ApiTags('Member')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.MEMBER)
@Controller('member')
export class MemberDashboardController {
  constructor(private readonly memberService: MemberService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Member dashboard with active plan details' })
  getDashboard(@CurrentUser() user: JwtUser) {
    return this.memberService.getDashboard(user);
  }
}
