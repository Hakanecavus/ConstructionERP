import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(Role.SUPER_ADMIN)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('tenants')
  getAllTenants() {
    return this.adminService.getAllTenants();
  }

  @Post('tenants')
  createTenant(
    @Body()
    body: {
      name: string;
      slug: string;
      email: string;
      phone?: string;
      password?: string;
      adminName?: string;
      fullName?: string;
    },
  ) {
    return this.adminService.createTenant(body);
  }

  @Post('tenants/:id/migrate')
  runTenantMigration(@Param('id') tenantId: string) {
    return this.adminService.runTenantMigration(tenantId);
  }

  @Patch('tenants/:id')
  updateTenant(@Param('id') tenantId: string, @Body() body: any) {
    return this.adminService.updateTenant(tenantId, body);
  }

  @Patch('tenants/:id/status')
  toggleTenantStatus(@Param('id') tenantId: string, @Body() body: { isActive: boolean }) {
    return this.adminService.toggleTenantStatus(tenantId, body.isActive);
  }

  @Delete('tenants/:id')
  deleteTenant(@Param('id') tenantId: string) {
    return this.adminService.deleteTenant(tenantId);
  }

  @Get('upgrade-requests')
  getUpgradeRequests() {
    return this.adminService.getUpgradeRequests();
  }

  @Patch('upgrade-requests/:id/approve')
  approveUpgradeRequest(@Param('id') id: string) {
    return this.adminService.approveUpgradeRequest(id);
  }

  @Patch('upgrade-requests/:id/reject')
  rejectUpgradeRequest(@Param('id') id: string) {
    return this.adminService.rejectUpgradeRequest(id);
  }
}
