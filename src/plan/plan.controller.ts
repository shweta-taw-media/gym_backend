import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { PlanService } from './plan.service';

@ApiTags('Plan')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.GYM_ADMIN)
@Controller('plan')
export class PlanController {
  constructor(private readonly planService: PlanService) {}

  @Post('create')
  @ApiOperation({ summary: 'Gym admin creates plan' })
  create(@CurrentUser() user: JwtUser, @Body() dto: CreatePlanDto) {
    return this.planService.create(user, dto);
  }

  @Get('list')
  @ApiOperation({ summary: 'Gym admin gets plan list' })
  findAll(@CurrentUser() user: JwtUser) {
    return this.planService.findAll(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Gym admin gets plan detail' })
  findOne(@CurrentUser() user: JwtUser, @Param('id') planId: string) {
    return this.planService.findOne(user, planId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Gym admin updates plan' })
  update(@CurrentUser() user: JwtUser, @Param('id') planId: string, @Body() dto: UpdatePlanDto) {
    return this.planService.update(user, planId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Gym admin deletes plan' })
  remove(@CurrentUser() user: JwtUser, @Param('id') planId: string) {
    return this.planService.remove(user, planId);
  }
}
