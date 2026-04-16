import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class SendNotificationDto {
  @ApiProperty({ example: 'member-user-id' })
  @IsString()
  memberId!: string;

  @ApiProperty({ example: 'Plan Expiry Reminder' })
  @IsString()
  @MinLength(3)
  subject!: string;

  @ApiProperty({ example: 'Your current plan will expire in 3 days. Please renew soon.' })
  @IsString()
  @MinLength(3)
  message!: string;
}
