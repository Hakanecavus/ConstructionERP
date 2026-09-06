import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, projectId?: string, targetDate?: string) {
    const where: any = { tenantId };
    if (projectId && projectId !== 'ALL') {
      where.projectId = projectId;
    }
    if (targetDate) {
      where.targetDate = targetDate;
    }
    return this.prisma.task.findMany({
      where,
      include: {
        project: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const task = await this.prisma.task.findFirst({
      where: { id, tenantId },
      include: {
        project: { select: { id: true, name: true } },
      },
    });
    if (!task) throw new NotFoundException('Görev bulunamadı.');
    return task;
  }

  async create(tenantId: string, data: any) {
    return this.prisma.task.create({
      data: {
        tenantId,
        projectId: data.projectId,
        title: data.title,
        description: data.description || '',
        assignedType: data.assignedType || 'WORKERS',
        assignedWorkerNames: data.assignedWorkerNames || [],
        subcontractorName: data.subcontractorName || null,
        targetDate: data.targetDate,
        priority: data.priority || 'Normal',
        status: data.status || 'PLANNED',
        completionNotes: data.completionNotes || null,
        completionPhotoUrl: data.completionPhotoUrl || null,
        architectNotes: data.architectNotes || [],
      },
    });
  }

  async update(tenantId: string, id: string, data: any) {
    const existing = await this.findOne(tenantId, id);
    return this.prisma.task.update({
      where: { id: existing.id },
      data,
    });
  }

  async softDelete(tenantId: string, id: string) {
    const existing = await this.findOne(tenantId, id);
    return this.prisma.task.update({
      where: { id: existing.id },
      data: { isCancelled: true, status: 'CANCELLED' },
    });
  }
}
