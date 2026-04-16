import { Body, Controller, Get, Headers, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { Roles } from './decorators/roles.decorator';
import { CreateGymAdminDto } from './dto/create-gym-admin.dto';
import { CreateMemberDto } from './dto/create-member.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UserRole } from './enums/user-role.enum';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import type { JwtUser } from './interfaces/jwt-user.interface';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login for SUPER_ADMIN, GYM_ADMIN, MEMBER' })
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('forgot-password')
  @HttpCode(200)
  @ApiOperation({ summary: 'Send password reset link to user email' })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @HttpCode(200)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reset password using bearer reset token' })
  resetPassword(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: ResetPasswordDto,
  ) {
    return this.authService.resetPassword(authorization, dto);
  }

  @Post('super-admin/create-gym-admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Super admin creates gym and gym admin' })
  createGymAdmin(@CurrentUser() user: JwtUser, @Body() dto: CreateGymAdminDto) {
    return this.authService.createGymAdmin(user, dto);
  }

  @Post('gym-admin/create-member')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.GYM_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Gym admin creates member' })
  createMember(@CurrentUser() user: JwtUser, @Body() dto: CreateMemberDto) {
    return this.authService.createMember(user, dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get logged-in profile' })
  getProfile(@CurrentUser() user: JwtUser) {
    return this.authService.getProfile(user.sub);
  }
}
