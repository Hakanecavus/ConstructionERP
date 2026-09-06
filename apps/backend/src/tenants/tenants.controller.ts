import { Controller, Get, Patch, Post, Body, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TenantsService } from './tenants.service';
import { GetUser } from '../auth/get-user.decorator';

@Controller('tenant')
@UseGuards(AuthGuard('jwt'))
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get('me')
  getMyTenant(@GetUser() user: any) {
    return this.tenantsService.getMyTenant(user.tenantId);
  }

  @Patch('me')
  updateMyTenantProfile(@GetUser() user: any, @Body() dto: any) {
    return this.tenantsService.updateMyTenantProfile(user.tenantId, dto);
  }

  @Post('payment-method')
  updatePaymentMethod(@GetUser() user: any, @Body() dto: any) {
    return this.tenantsService.updatePaymentMethod(user.tenantId, dto);
  }

  @Patch('subscription/upgrade')
  upgradeSubscription(@GetUser() user: any, @Body() dto: any) {
    return this.tenantsService.upgradeSubscription(user.tenantId, dto);
  }

  @Post('pay-now')
  payNow(@GetUser() user: any) {
    return this.tenantsService.payNow(user.tenantId);
  }

  @Post('upgrade-request')
  createUpgradeRequest(@GetUser() user: any, @Body() dto: { requestedPlan: string }) {
    return this.tenantsService.createUpgradeRequest(user, dto);
  }
}
