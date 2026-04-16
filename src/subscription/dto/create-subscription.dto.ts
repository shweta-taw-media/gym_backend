import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateSubscriptionDto {
  @ApiProperty({ example: 'member-user-id' })
  @IsString()
  memberId!: string;

  @ApiProperty({ example: 'plan-id' })
  @IsString()
  planId!: string;

  @ApiPropertyOptional({ example: '2026-04-09T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  startDate?: string;
}
