import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { DailyReportsService } from './daily-reports.service';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from '../auth/get-user.decorator';

@Controller('daily-reports')
@UseGuards(AuthGuard('jwt'))
export class DailyReportsController {
  constructor(private dailyReportsService: DailyReportsService) {}

  @Post()
  create(
    @GetUser('tenantId') tenantId: string,
    @GetUser('id') userId: string,
    @Body() dto: any,
  ) {
    return this.dailyReportsService.create(tenantId, userId, dto);
  }

  @Get()
  findAll(
    @GetUser('tenantId') tenantId: string,
    @Query('projectId') projectId?: string,
  ) {
    return this.dailyReportsService.findAll(tenantId, projectId);
  }
}
