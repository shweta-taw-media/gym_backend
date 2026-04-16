import { Module } from '@nestjs/common';
import { MemberDashboardController } from './member-dashboard.controller';
import { MemberController } from './member.controller';
import { MemberService } from './member.service';

@Module({
  controllers: [MemberController, MemberDashboardController],
  providers: [MemberService],
})
export class MemberModule {}
