import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InventoryItemsService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, projectId?: string) {
    return this.prisma.inventoryItem.findMany({
      where: {
        tenantId,
        ...(projectId ? { projectId } : {}),
      },
      orderBy: { name: 'asc' },
    });
  }

  async create(tenantId: string, dto: any) {
    let projectId = dto.projectId;
    if (!projectId) {
      const proj = await this.prisma.project.findFirst({ where: { tenantId } });
      projectId = proj?.id;
    }

    return this.prisma.inventoryItem.create({
      data: {
        tenantId,
        projectId: projectId!,
        name: dto.name,
        category: dto.category || 'Genel Malzeme',
        unit: dto.unit || 'Adet',
        quantity: dto.quantity ? parseFloat(dto.quantity) : 0,
        minQuantity: dto.minQuantity ? parseFloat(dto.minQuantity) : 0,
      },
    });
  }
}
