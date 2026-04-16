import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreatePlanDto {
  @ApiProperty({ example: 'Monthly Basic' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 999 })
  @IsNumber()
  @Min(1)
  price!: number;

  @ApiProperty({ example: 30 })
  @IsNumber()
  @Min(1)
  durationDays!: number;

  @ApiPropertyOptional({ example: 'Basic monthly fitness plan' })
  @IsOptional()
  @IsString()
  description?: string;
}
