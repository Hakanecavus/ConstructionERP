import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DailyReportsService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, userId: string, dto: any) {
    return this.prisma.dailyReport.create({
      data: {
        tenantId,
        createdById: userId,
        projectId: dto.projectId,
        reportDate: dto.reportDate ? new Date(dto.reportDate) : new Date(),
        weather: dto.weather,
        workerCount: parseInt(dto.workerCount || '0', 10),
        description: dto.description,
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
