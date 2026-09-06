import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AttendanceStatus } from '@prisma/client';

@Injectable()
export class PersonnelService {
  constructor(private prisma: PrismaService) {}

  // Personnel CRUD
  async createPersonnel(tenantId: string, dto: any) {
    return this.prisma.personnel.create({
      data: {
        tenantId,
        projectId: dto.projectId || null,
        fullName: dto.fullName,
        phone: dto.phone,
        trade: dto.trade,
        wageType: dto.wageType || 'DAILY',
        dailyRate: dto.dailyRate ? parseFloat(dto.dailyRate) : 0,
        subcontractor: dto.subcontractor,
      },
      include: {
        project: { select: { id: true, name: true } },
      },
    });
  }

  async findAllPersonnel(tenantId: string, projectId?: string) {
    return this.prisma.personnel.findMany({
      where: {
        tenantId,
        isActive: true,
        ...(projectId ? { projectId } : {}),
      },
      include: {
        project: { select: { id: true, name: true } },
      },
      orderBy: { fullName: 'asc' },
    });
  }

  // Attendance (Puantaj) Record Creation & Listing
  async recordAttendance(tenantId: string, dto: {
    projectId: string;
    personnelId: string;
    date: string;
    status: AttendanceStatus;
    overtimeHours?: number;
    notes?: string;
  }) {
    const attendanceDate = new Date(dto.date);

    // Upsert attendance record for personnel on date
    const existing = await this.prisma.attendance.findFirst({
      where: {
        tenantId,
        personnelId: dto.personnelId,
        date: attendanceDate,
      },
    });

    if (existing) {
      return this.prisma.attendance.update({
        where: { id: existing.id },
        data: {
          status: dto.status,
          overtimeHours: dto.overtimeHours || 0,
          notes: dto.notes,
        },
      });
    }

    return this.prisma.attendance.create({
      data: {
        tenantId,
        projectId: dto.projectId,
        personnelId: dto.personnelId,
        date: attendanceDate,
        status: dto.status,
        overtimeHours: dto.overtimeHours || 0,
        notes: dto.notes,
      },
    });
  }

  async getAttendanceReport(tenantId: string, projectId: string, date: string) {
    const attendanceDate = new Date(date);

    return this.prisma.attendance.findMany({
      where: {
        tenantId,
        projectId,
        date: attendanceDate,
      },
      include: {
        personnel: true,
      },
    });
  }
}
