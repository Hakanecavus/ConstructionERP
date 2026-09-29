import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DailyReportsService {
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

    return this.prisma.dailyReport.create({
      data: {
        tenantId,
        createdById: userId,
        projectId,
        reportDate: dto.reportDate ? new Date(dto.reportDate) : new Date(),
        weather: dto.weather,
        workerCount: parseInt(dto.workerCount || '0', 10),
        description: dto.description || '',
        issues: dto.issues,
        photoUrls: dto.photoUrls || [],
      },
      include: {
        project: { select: { id: true, name: true } },
        createdBy: { select: { id: true, fullName: true } },
      },
    });
  }

  async findAll(tenantId: string, projectId?: string) {
    return this.prisma.dailyReport.findMany({
      where: {
        tenantId,
        ...(projectId ? { projectId } : {}),
      },
      include: {
        project: { select: { id: true, name: true } },
        createdBy: { select: { id: true, fullName: true } },
      },
      orderBy: { reportDate: 'desc' },
    });
  }
}
