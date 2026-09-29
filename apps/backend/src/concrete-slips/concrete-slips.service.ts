import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ConcreteSlipsService {
  constructor(private prisma: PrismaService) {}

  private async getOrCreateProjectId(tenantId: string, inputProjectId?: string): Promise<string> {
    if (inputProjectId) {
      const found = await this.prisma.project.findFirst({
        where: { tenantId, id: inputProjectId },
      });
      if (found) return found.id;
    }

    const first = await this.prisma.project.findFirst({
      where: { tenantId },
    });
    if (first) return first.id;

    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    const created = await this.prisma.project.create({
      data: {
        tenantId,
        name: `${tenant?.name || 'Çavuş İnşaat'} Şantiyesi (1. Etap)`,
        status: 'ACTIVE',
      },
    });
    return created.id;
  }

  async create(tenantId: string, userId: string, dto: any) {
    const projectId = await this.getOrCreateProjectId(tenantId, dto.projectId);

    return this.prisma.concreteSlip.create({
      data: {
        tenantId,
        createdById: userId,
        projectId,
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
