import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ConcreteSlipsService } from './concrete-slips.service';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from '../auth/get-user.decorator';

@Controller('concrete-slips')
@UseGuards(AuthGuard('jwt'))
export class ConcreteSlipsController {
  constructor(private concreteSlipsService: ConcreteSlipsService) {}

  @Post()
  create(
    @GetUser('tenantId') tenantId: string,
    @GetUser('id') userId: string,
    @Body() dto: any,
  ) {
    return this.concreteSlipsService.create(tenantId, userId, dto);
  }

  @Get()
  findAll(
    @GetUser('tenantId') tenantId: string,
    @Query('projectId') projectId?: string,
  ) {
    return this.concreteSlipsService.findAll(tenantId, projectId);
  }

  @Get('stats')
  getStats(
    @GetUser('tenantId') tenantId: string,
    @Query('projectId') projectId?: string,
  ) {
    return this.concreteSlipsService.getStats(tenantId, projectId);
  }
}
