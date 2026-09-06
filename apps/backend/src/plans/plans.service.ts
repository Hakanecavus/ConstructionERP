import { Injectable, NotFoundException, ConflictException, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const ALL_MODULE_KEYS = [
  'daily_reports',
  'concrete_slips',
  'material_requisitions',
  'inventory',
  'gantt',
  'quality',
  'hse',
  'equipment',
  'finance',
  'custom_rbac',
];

@Injectable()
export class PlansService implements OnModuleInit {
  constructor(private prisma: PrismaService) {}

  async onModuleInit() {
    await this.seedDefaultPlans();
  }

  async seedDefaultPlans() {
    const count = await this.prisma.saaSPlan.count();
    if (count > 0) return;

    const defaultPlans = [
      {
        name: 'Deneme Sürümü (Trial)',
        code: 'TRIAL',
        monthlyPrice: 0,
        maxProjects: 1,
        maxUsers: 2,
        includedModules: ['daily_reports', 'concrete_slips', 'material_requisitions'],
        description: '14 gün ücretsiz deneme paketi',
        badgeTag: 'Ücretsiz',
        isPopular: false,
        isActive: true,
      },
      {
        name: 'Starter',
        code: 'STARTER',
        monthlyPrice: 2990,
        maxProjects: 3,
        maxUsers: 3,
        includedModules: ['daily_reports', 'concrete_slips', 'material_requisitions', 'inventory'],
        description: 'Küçük ölçekli müteahhitler ve şantiyeler için başlangıç paketi',
        badgeTag: 'Başlangıç',
        isPopular: false,
        isActive: true,
      },
      {
        name: 'Professional',
        code: 'PROFESSIONAL',
        monthlyPrice: 5990,
        maxProjects: 10,
        maxUsers: 25,
        includedModules: [
          'daily_reports',
          'concrete_slips',
          'material_requisitions',
          'inventory',
          'gantt',
          'quality',
          'hse',
          'equipment',
        ],
        description: 'Orta ölçekli inşaat firmaları ve çoklu şantiye yönetimi',
        badgeTag: 'En Çok Tercih Edilen',
        isPopular: true,
        isActive: true,
      },
      {
        name: 'Enterprise',
        code: 'ENTERPRISE',
        monthlyPrice: 12990,
        maxProjects: 999,
        maxUsers: 999,
        includedModules: ALL_MODULE_KEYS,
        description: 'Büyük taahhüt firmaları için sınırsız şantiye, kullanıcı ve yetki yönetimi',
        badgeTag: 'Sınırsız Güç',
        isPopular: false,
        isActive: true,
      },
    ];

    for (const plan of defaultPlans) {
      await this.prisma.saaSPlan.create({ data: plan });
    }
  }

  async getAllPlans() {
    return this.prisma.saaSPlan.findMany({
      orderBy: { monthlyPrice: 'asc' },
    });
  }

  async getActivePlans() {
    return this.prisma.saaSPlan.findMany({
      where: { isActive: true, isPublic: true },
      orderBy: { monthlyPrice: 'asc' },
    });
  }

  async createPlan(dto: {
    name: string;
    code: string;
    monthlyPrice: number;
    maxProjects: number;
    maxUsers: number;
    includedModules: string[];
    description?: string;
    badgeTag?: string;
    isPopular?: boolean;
    isPublic?: boolean;
  }) {
    const codeUpper = dto.code.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    const existing = await this.prisma.saaSPlan.findUnique({
      where: { code: codeUpper },
    });
    if (existing) {
      throw new ConflictException(`"${codeUpper}" kodlu bir abonelik paketi zaten bulunuyor.`);
    }

    return this.prisma.saaSPlan.create({
      data: {
        name: dto.name,
        code: codeUpper,
        monthlyPrice: Number(dto.monthlyPrice) || 0,
        maxProjects: Number(dto.maxProjects) || 1,
        maxUsers: Number(dto.maxUsers) || 1,
        includedModules: dto.includedModules || [],
        description: dto.description || '',
        badgeTag: dto.badgeTag || '',
        isPopular: Boolean(dto.isPopular),
        isPublic: dto.isPublic !== undefined ? Boolean(dto.isPublic) : true,
        isActive: true,
      },
    });
  }

  async updatePlan(
    id: string,
    dto: {
      name?: string;
      code?: string;
      monthlyPrice?: number;
      maxProjects?: number;
      maxUsers?: number;
      includedModules?: string[];
      description?: string;
      badgeTag?: string;
      isPopular?: boolean;
      isPublic?: boolean;
      isActive?: boolean;
    },
  ) {
    const plan = await this.prisma.saaSPlan.findUnique({ where: { id } });
    if (!plan) throw new NotFoundException('Plan bulunamadı.');

    return this.prisma.saaSPlan.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.code && { code: dto.code.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_') }),
        ...(dto.monthlyPrice !== undefined && { monthlyPrice: Number(dto.monthlyPrice) }),
        ...(dto.maxProjects !== undefined && { maxProjects: Number(dto.maxProjects) }),
        ...(dto.maxUsers !== undefined && { maxUsers: Number(dto.maxUsers) }),
        ...(dto.includedModules && { includedModules: dto.includedModules }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.badgeTag !== undefined && { badgeTag: dto.badgeTag }),
        ...(dto.isPopular !== undefined && { isPopular: dto.isPopular }),
        ...(dto.isPublic !== undefined && { isPublic: dto.isPublic }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
  }

  async deletePlan(id: string) {
    const plan = await this.prisma.saaSPlan.findUnique({ where: { id } });
    if (!plan) throw new NotFoundException('Plan bulunamadı.');

    await this.prisma.saaSPlan.delete({ where: { id } });
    return { success: true, message: `${plan.name} paketi silindi.` };
  }
}
