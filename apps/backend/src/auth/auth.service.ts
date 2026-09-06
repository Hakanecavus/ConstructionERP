import { Injectable, UnauthorizedException, ConflictException, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { TenantConnectionManager } from '../prisma/tenant-connection.manager';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private tenantConnectionManager: TenantConnectionManager,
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

  async registerTenant(dto: {
    tenantName: string;
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Bu e-posta adresi zaten kullanımda.');
    }

    const slug = this.slugify(dto.tenantName);
    
    // Automatically provision dedicated PostgreSQL database for tenant
    const { dbName, dbUrl } = await this.tenantConnectionManager.provisionTenantDatabase(slug);

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const now = new Date();
    const trialEndDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    const tenant = await this.prisma.tenant.create({
      data: {
        name: dto.tenantName,
        slug,
        phone: dto.phone,
        email: dto.email,
        plan: 'TRIAL',
        mrr: 0,
        licenseStartDate: now,
        licenseEndDate: trialEndDate,
        maxProjectsAllowed: 1,
        isActive: true,
        users: {
          create: {
            email: dto.email,
            password: hashedPassword,
            fullName: dto.fullName,
            phone: dto.phone,
            role: Role.TENANT_ADMIN,
          },
        },
      },
      include: {
        users: true,
      },
    });

    // Also populate dedicated tenant DB with admin user
    try {
      const tenantClient = this.tenantConnectionManager.getTenantClient(dbUrl);
      const tenantDbTenant = await tenantClient.tenant.upsert({
        where: { id: tenant.id },
        update: {},
        create: {
          id: tenant.id,
          name: tenant.name,
          slug,
          email: dto.email,
          phone: dto.phone,
        },
      });

      await tenantClient.user.upsert({
        where: { email: dto.email },
        update: {},
        create: {
          id: tenant.users[0].id,
          tenantId: tenantDbTenant.id,
          email: dto.email,
          password: hashedPassword,
          fullName: dto.fullName,
          phone: dto.phone,
          role: Role.TENANT_ADMIN,
        },
      });
    } catch (e: any) {
      console.warn(`Notice: Populating standalone tenant DB: ${e.message}`);
    }

    const user = tenant.users[0];
    const token = this.generateToken(user.id, user.email, tenant.id, user.role);

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        tenantId: tenant.id,
        tenantName: tenant.name,
        slug: tenant.slug,
        subdomain: `${tenant.slug}.erp.com`,
        dbName,
      },
      accessToken: token,
    };
  }

  async login(dto: { email: string; password: string }, tenantSlug?: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: { tenant: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Geçersiz e-posta veya şifre.');
    }

    // STRICT MULTI-TENANT SUBDOMAIN LOGIN GUARD
    if (tenantSlug && tenantSlug !== 'admin' && tenantSlug !== 'www') {
      if (user.role !== 'SUPER_ADMIN' && user.tenant?.slug !== tenantSlug) {
        throw new UnauthorizedException(
          `"${dto.email}" kullanıcısı "${tenantSlug}" şirketine ait değildir.`
        );
      }
    }

    const now = new Date();
    const billingDueDate = user.tenant?.nextBillingDate || user.tenant?.licenseEndDate;
    let isSuspended = !user.tenant?.isActive || user.tenant?.status === 'SUSPENDED';

    if (billingDueDate && new Date(billingDueDate) < now) {
      const graceEnd = user.tenant?.gracePeriodEndDate || new Date(new Date(billingDueDate).getTime() + 7 * 86400000);
      if (now > graceEnd) {
        isSuspended = true;
      }
    }

    if (user.role !== 'SUPER_ADMIN' && isSuspended) {
      throw new UnauthorizedException(
        'Ödeme süreniz ve 7 günlük tolerans (grace period) süreniz dolmuş, şirket hesabınız dondurulmuştur. Verileriniz koruma altındadır. Lütfen ödeme yapın veya yönetici ile iletişime geçin.'
      );
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Geçersiz e-posta veya şifre.');
    }

    const token = this.generateToken(user.id, user.email, user.tenantId, user.role);

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        tenantName: user.tenant?.name,
        tenantSlug: user.tenant?.slug,
        mustChangePassword: user.mustChangePassword,
      },
      accessToken: token,
    };
  }

  private generateToken(userId: string, email: string, tenantId: string, role: string) {
    return this.jwtService.sign({
      sub: userId,
      email,
      tenantId,
      role,
    });
  }

  async getTenantUsers(tenantId: string) {
    const users = await this.prisma.user.findMany({
      where: { tenantId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    const getGroupRoleName = (r: string) => {
      if (r === 'SUPER_ADMIN') return 'Sistem Yöneticisi (IT Admin)';
      if (r === 'TENANT_ADMIN') return 'Şirket Yöneticisi (Admin)';
      if (r === 'PROJECT_MANAGER') return 'Şantiye Şefi';
      if (r === 'SITE_ENGINEER') return 'Saha Mühendisi';
      if (r === 'FOREMAN') return 'Satınalma Personeli';
      if (r === 'SUBCONTRACTOR') return 'Taşeron Yetkilisi';
      return r || 'Saha Personeli';
    };

    return users.map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      phone: u.phone || '0532 000 00 00',
      role: u.role,
      groupRole: getGroupRoleName(u.role),
      roleTitle: getGroupRoleName(u.role),
      assignedProjects: ['Tüm Şantiyeler'],
      status: u.isActive ? 'ACTIVE' : 'INACTIVE',
    }));
  }

  async updateUser(userId: string, dto: { fullName?: string; phone?: string; role?: any; email?: string; password?: string }, reqUser: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { tenant: true },
    });

    if (!user) {
      throw new UnauthorizedException('Kullanıcı bulunamadı.');
    }

    if (reqUser.role !== Role.SUPER_ADMIN && user.tenantId !== reqUser.tenantId) {
      throw new ForbiddenException('Bu kullanıcıyı güncelleme yetkiniz bulunmamaktadır.');
    }

    let hashedPassword: string | undefined;
    if (dto.password && dto.password.trim().length > 0) {
      if (dto.password.trim().length < 8) {
        throw new BadRequestException('Yeni şifre en az 8 karakter olmalıdır.');
      }
      hashedPassword = await bcrypt.hash(dto.password.trim(), 10);
    }

    let validRole: Role | undefined;
    if (dto.role) {
      if (Object.values(Role).includes(dto.role as Role)) {
        validRole = dto.role as Role;
      } else if (dto.role === 'role-site-manager' || dto.role === 'Şantiye Şefi') {
        validRole = Role.PROJECT_MANAGER;
      } else if (dto.role === 'role-purchasing-manager' || dto.role === 'Satınalma Müdürü') {
        validRole = Role.PROJECT_MANAGER;
      } else if (dto.role === 'role-site-engineer' || dto.role === 'Saha Mühendisi') {
        validRole = Role.SITE_ENGINEER;
      } else if (dto.role === 'role-purchasing-staff' || dto.role === 'Satınalma Personeli') {
        validRole = Role.FOREMAN;
      } else if (dto.role === 'role-hse-officer' || dto.role === 'İSG Uzmanı') {
        validRole = Role.SITE_ENGINEER;
      } else if (dto.role === 'role-architect' || dto.role === 'Şantiye Mimarı') {
        validRole = Role.SITE_ENGINEER;
      } else if (dto.role === 'SYSTEM_ADMIN' || dto.role === 'Sistem Yöneticisi (IT Admin)') {
        validRole = Role.SUPER_ADMIN;
      } else if (dto.role === 'TENANT_ADMIN' || dto.role === 'Şirket Yöneticisi (Admin)') {
        validRole = Role.TENANT_ADMIN;
      }
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.fullName && { fullName: dto.fullName }),
        ...(dto.phone && { phone: dto.phone }),
        ...(validRole && { role: validRole }),
        ...(dto.email && { email: dto.email }),
        ...(hashedPassword && { password: hashedPassword }),
      },
    });

    if (user.tenant?.slug && user.tenant.slug !== 'admin') {
      try {
        const slug = this.slugify(user.tenant.slug);
        const baseUrl = process.env.DATABASE_URL;
        if (!baseUrl) return;
        const dbName = `construction_erp_tenant_${slug.replace(/[^a-z0-9]/g, '_')}`;
        const dbUrlObj = new URL(baseUrl);
        dbUrlObj.pathname = `/${dbName}`;

        const tenantClient = this.tenantConnectionManager.getTenantClient(dbUrlObj.toString());
        await tenantClient.user.updateMany({
          where: { email: user.email },
          data: {
            ...(dto.fullName && { fullName: dto.fullName }),
            ...(dto.phone && { phone: dto.phone }),
            ...(dto.role && { role: dto.role }),
            ...(dto.email && { email: dto.email }),
          },
        });
      } catch (e: any) {
        console.warn(`Notice syncing tenant DB user update: ${e.message}`);
      }
    }

    return {
      id: updatedUser.id,
      fullName: updatedUser.fullName,
      email: updatedUser.email,
      phone: updatedUser.phone || '0532 000 00 00',
      role: updatedUser.role,
      groupRole: updatedUser.role === 'TENANT_ADMIN' || updatedUser.role === 'SUPER_ADMIN' ? 'Şirket Yöneticisi (Admin)' : 'Saha Personeli',
      assignedProjects: ['Tüm Şantiyeler'],
      status: updatedUser.isActive ? 'ACTIVE' : 'INACTIVE',
    };
  }

  async deleteUser(userId: string, reqUser: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { tenant: true },
    });

    if (!user) {
      throw new BadRequestException('Silinecek kullanıcı bulunamadı.');
    }

    if (reqUser.id === userId || reqUser.email === user.email) {
      throw new BadRequestException('Kendi hesabınızı silemezsiniz.');
    }

    if (reqUser.role !== Role.SUPER_ADMIN && user.tenantId !== reqUser.tenantId) {
      throw new ForbiddenException('Bu kullanıcıyı silme yetkiniz bulunmamaktadır.');
    }

    await this.prisma.user.delete({
      where: { id: userId },
    });

    if (user.tenant?.slug && user.tenant.slug !== 'admin') {
      try {
        const slug = this.slugify(user.tenant.slug);
        const baseUrl = process.env.DATABASE_URL;
        if (baseUrl) {
          const dbName = `construction_erp_tenant_${slug.replace(/[^a-z0-9]/g, '_')}`;
          const dbUrlObj = new URL(baseUrl);
          dbUrlObj.pathname = `/${dbName}`;
          const tenantClient = this.tenantConnectionManager.getTenantClient(dbUrlObj.toString());
          await tenantClient.user.deleteMany({
            where: { email: user.email },
          });
        }
      } catch (e: any) {
        console.warn(`Notice syncing tenant DB user delete: ${e.message}`);
      }
    }

    return { success: true, message: 'Kullanıcı hesabı başarıyla silindi.' };
  }

  private sanitizeRole(roleInput: any): Role {
    if (!roleInput) return Role.SITE_ENGINEER;
    const str = String(roleInput).toUpperCase();
    if (Object.values(Role).includes(str as Role)) {
      return str as Role;
    }
    const lower = String(roleInput).toLowerCase();
    if (lower.includes('admin') || lower.includes('yönetici') || lower.includes('it')) return Role.TENANT_ADMIN;
    if (lower.includes('müdür') || lower.includes('yönetici') || lower.includes('manager')) return Role.PROJECT_MANAGER;
    if (lower.includes('şef') || lower.includes('foreman') || lower.includes('forman')) return Role.FOREMAN;
    if (lower.includes('taşeron') || lower.includes('subcontractor')) return Role.SUBCONTRACTOR;
    return Role.SITE_ENGINEER;
  }

  async createTenantUser(dto: { fullName: string; email: string; phone?: string; role?: any; password?: string; mustChangePassword?: boolean }, reqUser: any) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: reqUser.tenantId },
      include: {
        users: true,
        _count: { select: { users: true } },
      },
    });

    if (!tenant) {
      throw new NotFoundException('Şirket bulunamadı.');
    }

    // Determine max users allowed for tenant
    const planCode = tenant.plan || 'STARTER';
    const planObj = await this.prisma.saaSPlan.findUnique({ where: { code: planCode } });
    const planMax = planObj ? planObj.maxUsers : (planCode === 'STARTER' ? 3 : planCode === 'PROFESSIONAL' ? 25 : planCode === 'TRIAL' ? 2 : 999);
    
    // Strict plan limit check: if tenant.maxUsersAllowed is default or uncustomized, plan limit governs
    const maxAllowed = Math.min(tenant.maxUsersAllowed || 999, planMax);

    const currentCount = tenant._count.users || tenant.users.length;
    if (currentCount >= maxAllowed) {
      throw new BadRequestException(
        `Kullanıcı limitinize ulaşıldı! Mevcut paketiniz/ayarlarınız en fazla ${maxAllowed} kullanıcıya izin vermektedir. (Şu anki kullanıcı sayısı: ${currentCount}). Yeni kullanıcı eklemek için lütfen abonelik paketinizi yükseltin.`
      );
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingUser) {
      throw new ConflictException('Bu e-posta adresi zaten kullanımda.');
    }

    const sanitizedRole = this.sanitizeRole(dto.role);
    const hashedPassword = await bcrypt.hash(dto.password || '123456', 10);
    const mustChange = dto.mustChangePassword ?? false;

    const user = await this.prisma.user.create({
      data: {
        tenantId: reqUser.tenantId,
        email: dto.email,
        password: hashedPassword,
        fullName: dto.fullName,
        phone: dto.phone,
        role: sanitizedRole,
        mustChangePassword: mustChange,
      },
      include: { tenant: true },
    });

    if (user.tenant?.slug && user.tenant.slug !== 'admin') {
      try {
        const slug = this.slugify(user.tenant.slug);
        const baseUrl = process.env.DATABASE_URL;
        if (!baseUrl) return;
        const dbName = `construction_erp_tenant_${slug.replace(/[^a-z0-9]/g, '_')}`;
        const dbUrlObj = new URL(baseUrl);
        dbUrlObj.pathname = `/${dbName}`;

        const tenantClient = this.tenantConnectionManager.getTenantClient(dbUrlObj.toString());
        await tenantClient.user.create({
          data: {
            id: user.id,
            tenantId: user.tenantId,
            email: dto.email,
            password: hashedPassword,
            fullName: dto.fullName,
            phone: dto.phone,
            role: sanitizedRole,
            mustChangePassword: mustChange,
          },
        });
      } catch (e: any) {
        console.warn(`Notice syncing tenant DB user create: ${e.message}`);
      }
    }

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone || '0532 000 00 00',
      role: dto.role || sanitizedRole,
      mustChangePassword: user.mustChangePassword,
      groupRole: dto.role || (sanitizedRole === 'TENANT_ADMIN' || sanitizedRole === 'SUPER_ADMIN' ? 'Şirket Yöneticisi (Admin)' : 'Saha Personeli'),
      assignedProjects: ['Tüm Şantiyeler'],
      status: user.isActive ? 'ACTIVE' : 'INACTIVE',
    };
  }

  async changePassword(userId: string, newPassword: string) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        mustChangePassword: false,
      },
    });

    if (updatedUser.tenantId) {
      const tenant = await this.prisma.tenant.findUnique({ where: { id: updatedUser.tenantId } });
      if (tenant?.slug && tenant.slug !== 'admin') {
        try {
          const slug = this.slugify(tenant.slug);
          const baseUrl = process.env.DATABASE_URL;
        if (!baseUrl) return;
          const dbName = `construction_erp_tenant_${slug.replace(/[^a-z0-9]/g, '_')}`;
          const dbUrlObj = new URL(baseUrl);
          dbUrlObj.pathname = `/${dbName}`;

          const tenantClient = this.tenantConnectionManager.getTenantClient(dbUrlObj.toString());
          await tenantClient.user.updateMany({
            where: { id: userId },
            data: {
              password: hashedPassword,
              mustChangePassword: false,
            },
          });
        } catch (e: any) {
          console.warn(`Notice syncing tenant DB password update: ${e.message}`);
        }
      }
    }

    return { success: true, message: 'Şifreniz başarıyla değiştirildi.' };
  }

  /**
   * Canlı Demo Modu Giriş ve Otomatik Demo Tenant Oluşturma
   */
  async demoLogin() {
    const demoSlug = 'demo-insaat';
    const demoEmail = 'demo@constructerp.com';

    let tenant = await this.prisma.tenant.findUnique({
      where: { slug: demoSlug },
      include: { users: true },
    });

    if (!tenant) {
      const hashedPassword = await bcrypt.hash('demo123', 10);
      const now = new Date();
      const currentYear = now.getFullYear();
      const nextBillingDate = new Date(currentYear, now.getMonth() + 1, 30, 23, 59, 59);

      const { dbName, dbUrl } = await this.tenantConnectionManager.provisionTenantDatabase(demoSlug);

      tenant = await this.prisma.tenant.create({
        data: {
          name: 'Test İnşaat A.Ş. (Demo)',
          slug: demoSlug,
          phone: '+90 532 000 0000',
          email: demoEmail,
          plan: 'ENTERPRISE',
          mrr: 12990,
          licenseStartDate: now,
          licenseEndDate: nextBillingDate,
          nextBillingDate: nextBillingDate,
          maxProjectsAllowed: 999,
          isActive: true,
          status: 'ACTIVE',
          users: {
            create: {
              email: demoEmail,
              password: hashedPassword,
              fullName: 'Demo Test Kullanıcısı',
              phone: '+90 532 000 0000',
              role: Role.TENANT_ADMIN,
            },
          },
        },
        include: { users: true },
      });
    }

    const demoUser = tenant.users.find((u) => u.email === demoEmail) || tenant.users[0];

    const payload = {
      sub: demoUser.id,
      email: demoUser.email,
      tenantId: tenant.id,
      role: demoUser.role,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: demoUser.id,
        fullName: demoUser.fullName,
        email: demoUser.email,
        role: demoUser.role,
        tenantId: tenant.id,
        tenantName: tenant.name,
        tenantSlug: tenant.slug,
        isDemo: true,
      },
    };
  }

  async checkTenantBySlug(slug: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug },
      select: { id: true, name: true, slug: true, isActive: true },
    });

    if (!tenant || !tenant.isActive) {
      throw new NotFoundException(`"${slug}" adında kayıtlı aktif bir şirket bulunamadı.`);
    }

    return { exists: true, name: tenant.name, slug: tenant.slug };
  }
}
