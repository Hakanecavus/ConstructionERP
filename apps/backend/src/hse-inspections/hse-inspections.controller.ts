import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { HseInspectionsService } from './hse-inspections.service';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from '../auth/get-user.decorator';

@Controller('hse-inspections')
@UseGuards(AuthGuard('jwt'))
export class HseInspectionsController {
  constructor(private readonly hseService: HseInspectionsService) {}

  @Get()
  findAll(
    @GetUser('tenantId') tenantId: string,
    @Query('projectId') projectId?: string,
  ) {
    return this.hseService.findAll(tenantId, projectId);
  }

  @Post()
  create(
    @GetUser('tenantId') tenantId: string,
    @Body() dto: any,
  ) {
    return this.hseService.create(tenantId, dto);
  }
}
