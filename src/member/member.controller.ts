import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberStatusDto } from './dto/update-member-status.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { MemberService } from './member.service';

@ApiTags('Member')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.GYM_ADMIN)
@Controller('member')
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @Post('create')
  @ApiOperation({ summary: 'Gym admin creates member' })
  create(@CurrentUser() user: JwtUser, @Body() dto: CreateMemberDto) {
    return this.memberService.create(user, dto);
  }

  @Get('list')
  @ApiOperation({ summary: 'Gym admin gets member list' })
  findAll(@CurrentUser() user: JwtUser) {
    return this.memberService.findAll(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Gym admin gets member detail' })
  findOne(@CurrentUser() user: JwtUser, @Param('id') memberId: string) {
    return this.memberService.findOne(user, memberId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Gym admin updates member' })
  update(@CurrentUser() user: JwtUser, @Param('id') memberId: string, @Body() dto: UpdateMemberDto) {
    return this.memberService.update(user, memberId, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Gym admin updates member status' })
  updateStatus(
    @CurrentUser() user: JwtUser,
    @Param('id') memberId: string,
    @Body() dto: UpdateMemberStatusDto,
  ) {
    return this.memberService.updateStatus(user, memberId, dto);
  }
}
