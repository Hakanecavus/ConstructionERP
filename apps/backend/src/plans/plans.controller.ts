import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { PlansService } from './plans.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller()
export class PlansController {
  constructor(private plansService: PlansService) {}

  @Get('plans')
  getActivePlans() {
    return this.plansService.getActivePlans();
  }

  @Get('admin/plans')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  getAllPlans() {
    return this.plansService.getAllPlans();
  }

  @Post('admin/plans')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  createPlan(@Body() body: any) {
    return this.plansService.createPlan(body);
  }

  @Patch('admin/plans/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  updatePlan(@Param('id') id: string, @Body() body: any) {
    return this.plansService.updatePlan(id, body);
  }

  @Delete('admin/plans/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  deletePlan(@Param('id') id: string) {
    return this.plansService.deletePlan(id);
  }
}
