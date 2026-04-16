import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class CreateGymDto {
  @ApiProperty({
    example: 'Iron Temple Gym',
    description: 'Name of the gym',
  })
  @IsString()
  @MinLength(3, { message: 'Gym name must be at least 3 characters long' })
  name!: string;

  @ApiProperty({
    example: 'irontemple@gym.com',
    description: 'Email address of the gym',
  })
  @IsEmail({}, { message: 'Invalid email format' })
  email!: string;

  @ApiPropertyOptional({
    example: '+919999999999',
    description: 'Phone number of the gym',
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({
    example: 'Sector 21, Noida',
    description: 'Physical address of the gym',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    example: 'https://cdn.example.com/gym-logo.png',
    description: 'Logo URL of the gym',
  })
  @IsOptional()
  @IsUrl({}, { message: 'Invalid URL format' })
  logoUrl?: string;
}
