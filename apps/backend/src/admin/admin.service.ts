import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TenantConnectionManager } from '../prisma/tenant-connection.manager';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private tenantManager: TenantConnectionManager,
  ) {}

  private slugify(text: string): string {
    return text
      .toString()
      .trim()
      .replace(/Ğ/g, 'g').replace(/ğ/g, 'g')
      .replace(/Ü/g, 'u').replace(/ü/g, 'u')
      .replace(/Ş/g, 's').replace(/ş/g, 's')
      .replace(/İ/g, 'i').replace(/I/g, 'i').replace(/ı/g, 'i')
      .replace(/Ö/g, 'o').replace(/ö/g, 'o')
      .replace(/Ç/g, 'c').replace(/ç/g, 'c')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  async createTenant(dto: {
    name: string;
    slug: string;
    email: string;
    phone?: string;
    password?: string;
    adminName?: string;
    fullName?: string;
  }) {
    const existingTenant = await this.prisma.tenant.findFirst({
      where: { OR: [{ slug: dto.slug }, { email: dto.email }] },
    });
    if (existingTenant) {
      throw new ConflictException('Bu subdomain slug veya e-posta ile kayıtlı şirket bulunuyor.');
    }

    const adminFullName = dto.adminName || dto.fullName || `${dto.name} Yöneticisi`;
    const { dbName, dbUrl } = await this.tenantManager.provisionTenantDatabase(dto.slug);
    const hashedPassword = await bcrypt.hash(dto.password || '123456', 10);

    const tenant = await this.prisma.tenant.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        email: dto.email,
        phone: dto.phone,
        users: {
          create: {
            email: dto.email,
            password: hashedPassword,
            fullName: adminFullName,
            phone: dto.phone,
            role: Role.TENANT_ADMIN,
          },
        },
      },
      include: {
        users: true,
      },
    });

    try {
      const tenantClient = this.tenantManager.getTenantClient(dbUrl);
      const tenantDbTenant = await tenantClient.tenant.upsert({
        where: { id: tenant.id },
        update: {},
        create: {
          id: tenant.id,
          name: tenant.name,
          slug: dto.slug,
          email: dto.email,
          phone: dto.phone,
        },
      });
      await tenantClient.user.upsert({
        where: { email: dto.email },
        update: { fullName: adminFullName },
        create: {
          id: tenant.users[0].id,
          tenantId: tenantDbTenant.id,
          email: dto.email,
          password: hashedPassword,
          fullName: adminFullName,
          phone: dto.phone,
          role: Role.TENANT_ADMIN,
        },
      });
    } catch (e: any) {
      console.warn(`Notice: Populating standalone tenant DB: ${e.message}`);
    }

    return {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      subdomain: `${tenant.slug}.erp.com`,
      dbName,
      email: tenant.email,
      adminEmail: tenant.email,
      adminName: adminFullName,
      phone: tenant.phone,
      isActive: tenant.isActive,
      usersCount: 1,
      projectsCount: 0,
      createdAt: tenant.createdAt,
    };
  }

  async getAllTenants() {
    const tenants = await this.prisma.tenant.findMany({
      include: {
        users: {
          orderBy: { createdAt: 'asc' },
        },
        _count: {
          select: {
            users: true,
            projects: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const baseUrl = process.env.DATABASE_URL || 'postgresql://erp_user:erp_password@localhost:5433/construction_erp?schema=public';

    return tenants.map((t) => {
      const slug = this.slugify(t.slug || t.name || t.id.slice(0, 8));
      const dbName = `construction_erp_tenant_${slug.replace(/[^a-z0-9]/g, '_')}`;
      const dbUrlObj = new URL(baseUrl);
      dbUrlObj.pathname = `/${dbName}`;

      const now = new Date();
      const billingDueDate = t.nextBillingDate || t.licenseEndDate;
      let calculatedStatus = t.status || 'ACTIVE';
      let isExpiredOrSuspended = false;

      if (!t.isActive || t.status === 'SUSPENDED') {
        calculatedStatus = 'SUSPENDED';
        isExpiredOrSuspended = true;
      } else if (billingDueDate && new Date(billingDueDate) < now) {
        const graceEnd = t.gracePeriodEndDate || new Date(new Date(billingDueDate).getTime() + 7 * 86400000);
        if (now <= graceEnd) {
          calculatedStatus = 'PAST_DUE';
        } else {
          calculatedStatus = 'SUSPENDED';
          isExpiredOrSuspended = true;
        }
      }

      const initialAdminUser = t.users[0];
      const adminName = initialAdminUser?.fullName || `${t.name} Yöneticisi`;
      const adminEmail = initialAdminUser?.email || t.email || 'admin@firma.com';

      return {
        id: t.id,
        name: t.name,
        slug,
        subdomain: `${slug}.constructerp.com`,
        dbName,
        dbUrl: dbUrlObj.toString(),
        adminEmail,
        adminName,
        email: t.email,
        phone: t.phone,
        plan: t.plan || 'TRIAL',
        mrr: t.mrr ?? 0,
        licenseStartDate: t.licenseStartDate ? new Date(t.licenseStartDate).toISOString().split('T')[0] : new Date(t.createdAt).toISOString().split('T')[0],
        licenseEndDate: billingDueDate ? new Date(billingDueDate).toISOString().split('T')[0] : new Date(t.createdAt.getTime() + 14 * 86400000).toISOString().split('T')[0],
        nextBillingDate: billingDueDate ? new Date(billingDueDate).toISOString().split('T')[0] : null,
        gracePeriodEndDate: t.gracePeriodEndDate ? new Date(t.gracePeriodEndDate).toISOString().split('T')[0] : null,
        billingCycleDay: t.billingCycleDay || 30,
        paymentCardMasked: t.paymentCardMasked || null,
        activeUsersCount: t._count.users || 1,
        activeProjectsCount: t._count.projects || 0,
        maxProjectsAllowed: t.maxProjectsAllowed ?? (t.plan === 'TRIAL' ? 1 : 999),
        maxUsersAllowed: t.maxUsersAllowed ?? (t.plan === 'STARTER' ? 5 : t.plan === 'PROFESSIONAL' ? 25 : t.plan === 'TRIAL' ? 2 : 999),
        status: calculatedStatus,
        isActive: t.isActive && !isExpiredOrSuspended,
        usersCount: t._count.users,
        projectsCount: t._count.projects,
        createdAt: t.createdAt,
      };
    });
  }

  async updateTenant(
    tenantId: string,
    dto: {
      name?: string;
      slug?: string;
      subdomain?: string;
      plan?: string;
      mrr?: number;
      licenseStartDate?: string;
      licenseEndDate?: string;
      nextBillingDate?: string;
      billingCycleDay?: number;
      maxProjectsAllowed?: number;
      maxUsersAllowed?: number;
      status?: string;
      isActive?: boolean;
    },
  ) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant bulunamadı.');

    let newSlug: string | undefined;
    const rawSubdomain = dto.subdomain || dto.slug;
    if (rawSubdomain) {
      const cleaned = rawSubdomain.replace('.constructerp.com', '').replace('.erp.com', '');
      const formattedSlug = this.slugify(cleaned);
      if (formattedSlug && formattedSlug !== tenant.slug) {
        const existingWithSlug = await this.prisma.tenant.findFirst({
          where: { slug: formattedSlug, id: { not: tenantId } },
        });
        if (existingWithSlug) {
          throw new ConflictException(`"${formattedSlug}" alt alan adı (subdomain) zaten başka bir şirket tarafından kullanılmaktadır.`);
        }
        newSlug = formattedSlug;
      }
    }

    const targetStatus = dto.status || (dto.isActive === false ? 'SUSPENDED' : 'ACTIVE');
    const isExplicitActive = dto.isActive !== undefined ? dto.isActive : (targetStatus === 'ACTIVE' || targetStatus === 'PAST_DUE');

    const targetLicenseDate = dto.licenseEndDate || dto.nextBillingDate;

    const updated = await this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(newSlug && { slug: newSlug }),
        ...(dto.plan && { plan: dto.plan }),
        ...(dto.mrr !== undefined && { mrr: Number(dto.mrr) }),
        ...(dto.billingCycleDay !== undefined && { billingCycleDay: Number(dto.billingCycleDay) }),
        ...(dto.licenseStartDate && { licenseStartDate: new Date(dto.licenseStartDate) }),
        ...(targetLicenseDate && {
          licenseEndDate: new Date(targetLicenseDate),
          nextBillingDate: new Date(targetLicenseDate),
        }),
        ...(dto.maxProjectsAllowed !== undefined && { maxProjectsAllowed: Number(dto.maxProjectsAllowed) }),
        ...(dto.maxUsersAllowed !== undefined && { maxUsersAllowed: Number(dto.maxUsersAllowed) }),
        status: targetStatus,
        isActive: isExplicitActive,
      },
    });

    return updated;
  }

  async runTenantMigration(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant bulunamadı.');

    const slug = tenant.slug || tenant.id.slice(0, 8);
    const dbName = `construction_erp_tenant_${slug.replace(/[^a-z0-9_]/g, '_')}`;
    const baseUrl = process.env.DATABASE_URL || 'postgresql://erp_user:erp_password@localhost:5433/construction_erp?schema=public';
    const dbUrlObj = new URL(baseUrl);
    dbUrlObj.pathname = `/${dbName}`;

    return this.tenantManager.runMigrationsForTenant(dbUrlObj.toString());
  }

  async toggleTenantStatus(tenantId: string, isActive: boolean) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant bulunamadı.');

    if (tenant.slug === 'admin') {
      throw new ConflictException('Süper Admin hesabı pasifleştirilemez.');
    }

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        isActive,
        status: isActive ? 'ACTIVE' : 'SUSPENDED',
      },
    });
  }

  async deleteTenant(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant bulunamadı.');

    if (tenant.slug === 'admin') {
      throw new ConflictException('Süper Admin hesabı silinemez.');
    }

    const slug = this.slugify(tenant.slug || tenant.name || tenant.id.slice(0, 8));
    const dbName = `construction_erp_tenant_${slug.replace(/[^a-z0-9]/g, '_')}`;

    try {
      await this.prisma.$executeRawUnsafe(`DROP DATABASE IF EXISTS "${dbName}" WITH (FORCE);`);
    } catch (e: any) {
      console.warn(`Notice dropping database ${dbName}: ${e.message}`);
    }

    await this.prisma.user.deleteMany({ where: { tenantId } });
    await this.prisma.tenant.delete({ where: { id: tenantId } });

    return { success: true, message: `${tenant.name} şirketi, kullanıcıları ve veritabanı kalıcı olarak silindi.` };
  }

  async getUpgradeRequests() {
    return this.prisma.upgradeRequest.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async approveUpgradeRequest(requestId: string) {
    const req = await this.prisma.upgradeRequest.findUnique({ where: { id: requestId } });
    if (!req) throw new NotFoundException('Yükseltme talebi bulunamadı.');

    const PLAN_LIMITS: Record<string, { mrr: number; maxProjects: number }> = {
      STARTER: { mrr: 2990, maxProjects: 3 },
      PROFESSIONAL: { mrr: 5990, maxProjects: 10 },
      ENTERPRISE: { mrr: 12990, maxProjects: 999 },
    };

    const target = PLAN_LIMITS[req.requestedPlan] || { mrr: 5990, maxProjects: 10 };
    const now = new Date();
    const nextDate = new Date();
    nextDate.setMonth(nextDate.getMonth() + 1);

    await this.prisma.tenant.update({
      where: { id: req.tenantId },
      data: {
        plan: req.requestedPlan,
        mrr: target.mrr,
        maxProjectsAllowed: target.maxProjects,
        status: 'ACTIVE',
        isActive: true,
        licenseStartDate: now,
        licenseEndDate: nextDate,
        nextBillingDate: nextDate,
      },
    });

    return this.prisma.upgradeRequest.update({
      where: { id: requestId },
      data: { status: 'APPROVED' },
    });
  }

  async rejectUpgradeRequest(requestId: string) {
    return this.prisma.upgradeRequest.update({
      where: { id: requestId },
      data: { status: 'REJECTED' },
    });
  }
}
