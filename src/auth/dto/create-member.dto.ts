import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateMemberDto {
  @ApiProperty({ example: 'Priya Member' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'priya.member@gym.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Member@123' })
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiPropertyOptional({ example: '+918888888888' })
  @IsOptional()
  @IsString()
  phone?: string;
}
