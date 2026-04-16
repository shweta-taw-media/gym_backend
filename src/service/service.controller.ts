import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ServiceService } from './service.service';

@ApiTags('Service')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.GYM_ADMIN)
@Controller('service')
export class ServiceController {
  constructor(private readonly serviceService: ServiceService) {}

  @Post('create')
  @ApiOperation({ summary: 'Gym admin creates service' })
  create(@CurrentUser() user: JwtUser, @Body() dto: CreateServiceDto) {
    return this.serviceService.create(user, dto);
  }

  @Get('list')
  @ApiOperation({ summary: 'Gym admin gets service list' })
  findAll(@CurrentUser() user: JwtUser) {
    return this.serviceService.findAll(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Gym admin gets service detail' })
  findOne(@CurrentUser() user: JwtUser, @Param('id') serviceId: string) {
    return this.serviceService.findOne(user, serviceId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Gym admin updates service' })
  update(@CurrentUser() user: JwtUser, @Param('id') serviceId: string, @Body() dto: UpdateServiceDto) {
    return this.serviceService.update(user, serviceId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Gym admin deletes service' })
  remove(@CurrentUser() user: JwtUser, @Param('id') serviceId: string) {
    return this.serviceService.remove(user, serviceId);
  }
}
