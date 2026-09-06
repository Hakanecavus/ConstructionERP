import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { MaterialRequisitionsService } from './material-requisitions.service';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from '../auth/get-user.decorator';
import { RequisitionStatus } from '@prisma/client';

@Controller('material-requisitions')
@UseGuards(AuthGuard('jwt'))
export class MaterialRequisitionsController {
  constructor(private materialRequisitionsService: MaterialRequisitionsService) {}

  @Post()
  create(
    @GetUser('tenantId') tenantId: string,
    @GetUser('id') userId: string,
    @Body() dto: any,
  ) {
    return this.materialRequisitionsService.create(tenantId, userId, dto);
  }

  @Get()
  findAll(
    @GetUser('tenantId') tenantId: string,
    @Query('projectId') projectId?: string,
    @Query('status') status?: RequisitionStatus,
  ) {
    return this.materialRequisitionsService.findAll(tenantId, projectId, status);
  }

  @Patch(':id/status')
  updateStatus(
    @GetUser('tenantId') tenantId: string,
    @Param('id') id: string,
    @Body() dto: { status: RequisitionStatus; rejectionReason?: string },
  ) {
    return this.materialRequisitionsService.updateStatus(tenantId, id, dto.status, dto.rejectionReason);
  }
}
