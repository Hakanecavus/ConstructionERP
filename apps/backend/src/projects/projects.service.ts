import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: any) {
    return this.prisma.project.create({
      data: {
        tenantId,
        name: dto.name,
        code: dto.code,
        city: dto.city,
        district: dto.district,
        neighborhood: dto.neighborhood,
        fullAddress: dto.fullAddress,
        blockParcel: dto.blockParcel,
        permitNumber: dto.permitNumber,
        siteManagerName: dto.siteManagerName,
        budget: dto.budget ? parseFloat(dto.budget) : 0,
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        endDate: dto.endDate ? new Date(dto.endDate) : null,
      },
    });
  }

  async update(tenantId: string, id: string, dto: any) {
    const existing = await this.prisma.project.findFirst({
      where: { id, tenantId },
    });

    if (!existing) {
      throw new NotFoundException('Proje bulunamadı');
    }

    return this.prisma.project.update({
      where: { id },
      data: {
        name: dto.name ?? existing.name,
        code: dto.code ?? existing.code,
        city: dto.city ?? existing.city,
        district: dto.district ?? existing.district,
        neighborhood: dto.neighborhood ?? existing.neighborhood,
        fullAddress: dto.fullAddress ?? existing.fullAddress,
        blockParcel: dto.blockParcel ?? existing.blockParcel,
        permitNumber: dto.permitNumber ?? existing.permitNumber,
        siteManagerName: dto.siteManagerName ?? existing.siteManagerName,
        budget: dto.budget !== undefined ? parseFloat(dto.budget) : existing.budget,
        status: dto.status ?? existing.status,
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.project.findMany({
      where: { tenantId },
      include: {
        _count: {
          select: {
            concreteSlips: true,
            dailyReports: true,
            materialRequisitions: true,
            personnel: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const project = await this.prisma.project.findFirst({
      where: { id, tenantId },
      include: {
        concreteSlips: { take: 5, orderBy: { createdAt: 'desc' } },
        dailyReports: { take: 5, orderBy: { createdAt: 'desc' } },
        materialRequisitions: { take: 5, orderBy: { createdAt: 'desc' } },
        personnel: true,
      },
    });

    if (!project) {
      throw new NotFoundException('Proje bulunamadı');
    }

    return project;
  }
}
