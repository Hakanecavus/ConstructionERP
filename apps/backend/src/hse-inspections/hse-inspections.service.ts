import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HseInspectionsService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, projectId?: string) {
    return this.prisma.hseInspection.findMany({
      where: {
        tenantId,
        ...(projectId ? { projectId } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(tenantId: string, dto: any) {
    return this.prisma.hseInspection.create({
      data: {
        tenantId,
        projectId: dto.projectId || null,
        title: dto.title,
        category: dto.category || 'Genel İSG',
        riskLevel: dto.riskLevel || 'ORTA',
        location: dto.location || 'Şantiye Sahası',
        inspector: dto.inspector || 'İSG Uzmanı',
        actionRequired: dto.actionRequired || '',
        status: dto.status || 'OPEN',
      },
    });
  }
}
