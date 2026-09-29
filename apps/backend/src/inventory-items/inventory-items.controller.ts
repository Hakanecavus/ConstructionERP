import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { InventoryItemsService } from './inventory-items.service';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from '../auth/get-user.decorator';

@Controller('inventory-items')
@UseGuards(AuthGuard('jwt'))
export class InventoryItemsController {
  constructor(private readonly inventoryService: InventoryItemsService) {}

  @Get()
  findAll(
    @GetUser('tenantId') tenantId: string,
    @Query('projectId') projectId?: string,
  ) {
    return this.inventoryService.findAll(tenantId, projectId);
  }

  @Post()
  create(
    @GetUser('tenantId') tenantId: string,
    @Body() dto: any,
  ) {
    return this.inventoryService.create(tenantId, dto);
  }
}
