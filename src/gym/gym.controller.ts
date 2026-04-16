import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateGymDto } from './dto/create-gym.dto';
import { UpdateGymDto } from './dto/update-gym.dto';
import { GymService } from './gym.service';

@ApiTags('Gym Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
@Controller('gym')
export class GymController {
  constructor(private readonly gymService: GymService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new gym (Super Admin only)' })
  @ApiResponse({ status: 201, description: 'Gym created successfully' })
  @ApiResponse({ status: 400, description: 'Email already exists' })
  async create(@Body() dto: CreateGymDto) {
    return this.gymService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all gyms with members count (Super Admin only)' })
  @ApiResponse({ status: 200, description: 'List of all gyms' })
  async findAll() {
    return this.gymService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get gym details by ID (Super Admin only)' })
  @ApiResponse({ status: 200, description: 'Gym details' })
  @ApiResponse({ status: 404, description: 'Gym not found' })
  async findOne(@Param('id') gymId: string) {
    return this.gymService.findOne(gymId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update gym details (Super Admin only)' })
  @ApiResponse({ status: 200, description: 'Gym updated successfully' })
  @ApiResponse({ status: 404, description: 'Gym not found' })
  @ApiResponse({ status: 400, description: 'Email already exists' })
  async update(@Param('id') gymId: string, @Body() dto: UpdateGymDto) {
    return this.gymService.update(gymId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete gym (Super Admin only)' })
  @ApiResponse({ status: 200, description: 'Gym deleted successfully' })
  @ApiResponse({ status: 404, description: 'Gym not found' })
  async delete(@Param('id') gymId: string) {
    return this.gymService.delete(gymId);
  }
}
