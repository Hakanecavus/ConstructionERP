import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { PersonnelService } from './personnel.service';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from '../auth/get-user.decorator';
import { AttendanceStatus } from '@prisma/client';

@Controller('personnel')
@UseGuards(AuthGuard('jwt'))
export class PersonnelController {
  constructor(private personnelService: PersonnelService) {}

  @Post()
  createPersonnel(@GetUser('tenantId') tenantId: string, @Body() dto: any) {
    return this.personnelService.createPersonnel(tenantId, dto);
  }

  @Get()
  findAllPersonnel(
    @GetUser('tenantId') tenantId: string,
    @Query('projectId') projectId?: string,
  ) {
    return this.personnelService.findAllPersonnel(tenantId, projectId);
  }

  @Post('attendance')
  recordAttendance(
    @GetUser('tenantId') tenantId: string,
    @Body() dto: {
      projectId: string;
      personnelId: string;
      date: string;
      status: AttendanceStatus;
      overtimeHours?: number;
      notes?: string;
    },
  ) {
    return this.personnelService.recordAttendance(tenantId, dto);
  }

  @Get('attendance')
  getAttendanceReport(
    @GetUser('tenantId') tenantId: string,
    @Query('projectId') projectId: string,
    @Query('date') date: string,
  ) {
    return this.personnelService.getAttendanceReport(tenantId, projectId, date);
  }
}
