import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateGymAdminDto {
  @ApiProperty({ example: 'Fit Arena Gym' })
  @IsString()
  gymName!: string;

  @ApiProperty({ example: 'fitarena@gym.com' })
  @IsEmail()
  gymEmail!: string;

  @ApiPropertyOptional({ example: '+919999999999' })
  @IsOptional()
  @IsString()
  gymPhone?: string;

  @ApiPropertyOptional({ example: 'Main Road, Jaipur' })
  @IsOptional()
  @IsString()
  gymAddress?: string;

  @ApiProperty({ example: 'Rohit Admin' })
  @IsString()
  adminName!: string;

  @ApiProperty({ example: 'rohit.admin@gym.com' })
  @IsEmail()
  adminEmail!: string;

  @ApiProperty({ example: 'Admin@123' })
  @IsString()
  @MinLength(6)
  adminPassword!: string;
}
