import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ConcreteSlipsService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, userId: string, dto: any) {
    return this.prisma.concreteSlip.create({
      data: {
        tenantId,
        createdById: userId,
        projectId: dto.projectId,
        slipNumber: dto.slipNumber,
        supplierName: dto.supplierName,
        concreteClass: dto.concreteClass || 'C30',
        slump: dto.slump,
        volume: parseFloat(dto.volume),
        elementName: dto.elementName,
        mixerPlate: dto.mixerPlate,
        pumpPlate: dto.pumpPlate,
        pourDate: dto.pourDate ? new Date(dto.pourDate) : new Date(),
        imageUrl: dto.imageUrl,
        notes: dto.notes,
      },
      include: {
        project: { select: { id: true, name: true } },
        createdBy: { select: { id: true, fullName: true } },
      },
    });
  }

  async findAll(tenantId: string, projectId?: string) {
    return this.prisma.concreteSlip.findMany({
      where: {
        tenantId,
        ...(projectId ? { projectId } : {}),
      },
      include: {
        project: { select: { id: true, name: true } },
        createdBy: { select: { id: true, fullName: true } },
      },
      orderBy: { pourDate: 'desc' },
    });
  }

  async getStats(tenantId: string, projectId?: string) {
    const slips = await this.prisma.concreteSlip.findMany({
      where: {
        tenantId,
        ...(projectId ? { projectId } : {}),
      },
    });

    const totalVolume = slips.reduce((sum, item) => sum + item.volume, 0);
    const count = slips.length;

    // Group by concrete class
    const byClass: Record<string, number> = {};
    slips.forEach((item) => {
      byClass[item.concreteClass] = (byClass[item.concreteClass] || 0) + item.volume;
    });

    return {
      totalVolume,
      totalCount: count,
      byClass,
    };
  }
}
