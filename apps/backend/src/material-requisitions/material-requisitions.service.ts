import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RequisitionStatus } from '@prisma/client';

@Injectable()
export class MaterialRequisitionsService {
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
    const count = await this.prisma.materialRequisition.count({ where: { tenantId } });
    const requisitionNo = `REQ-${(count + 1).toString().padStart(5, '0')}`;

    return this.prisma.materialRequisition.create({
      data: {
        tenantId,
        requestedById: userId,
        projectId,
        requisitionNo,
        itemName: dto.itemName,
        quantity: parseFloat(dto.quantity),
        unit: dto.unit,
        urgency: dto.urgency || 'NORMAL',
        notes: dto.notes,
      },
      include: {
        project: { select: { id: true, name: true } },
        requestedBy: { select: { id: true, fullName: true } },
      },
    });
  }

  async findAll(tenantId: string, projectId?: string, status?: RequisitionStatus) {
    return this.prisma.materialRequisition.findMany({
      where: {
        tenantId,
        ...(projectId ? { projectId } : {}),
        ...(status ? { status } : {}),
      },
      include: {
        project: { select: { id: true, name: true } },
        requestedBy: { select: { id: true, fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(tenantId: string, id: string, status: RequisitionStatus, rejectionReason?: string) {
    const requisition = await this.prisma.materialRequisition.findFirst({
      where: { id, tenantId },
    });

    if (!requisition) {
      throw new NotFoundException('Malzeme talebi bulunamadı');
    }

    return this.prisma.materialRequisition.update({
      where: { id },
      data: {
        status,
        rejectionReason,
      },
    });
  }
}
