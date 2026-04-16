import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateServiceDto {
  @ApiProperty({ example: 'Personal Training' })
  @IsString()
  name!: string;

  @ApiPropertyOptional({ example: 'One to one personal trainer sessions' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 1499 })
  @IsNumber()
  @Min(0)
  price!: number;
}
