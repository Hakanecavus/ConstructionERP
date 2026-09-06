import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Tenant kendi detaylarını ve abonelik/ödeme bilgilerini çeker
   */
  async getMyTenant(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        _count: {
          select: { users: true, projects: true },
        },
      },
    });

    if (!tenant) throw new NotFoundException('Şirket bulunamadı.');

    const now = new Date();
    let status = tenant.status || 'ACTIVE';
    let gracePeriodEndDate = tenant.gracePeriodEndDate;

    const billingDueDate = tenant.nextBillingDate || tenant.licenseEndDate;
    if (!tenant.isActive) {
      status = 'SUSPENDED';
    } else if (billingDueDate && new Date(billingDueDate) < now) {
      const graceEnd = tenant.gracePeriodEndDate || new Date(new Date(billingDueDate).getTime() + 7 * 86400000);
      gracePeriodEndDate = graceEnd;

      if (now <= graceEnd) {
        status = 'PAST_DUE'; // 7 Günlük Tolerans Süresinde
      } else {
        status = 'SUSPENDED'; // Grace period bitti, donduruldu
      }
    } else {
      status = 'ACTIVE';
    }

    return {
      ...tenant,
      status,
      gracePeriodEndDate,
      usersCount: tenant._count.users,
      projectsCount: tenant._count.projects,
    };
  }

  /**
   * Tenant şirket profil bilgilerini günceller (Unvan, Vergi No, Telefon, Adres vb.)
   */
  async updateMyTenantProfile(
    tenantId: string,
    dto: {
      name?: string;
      taxNumber?: string;
      address?: string;
      phone?: string;
      email?: string;
    },
  ) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Şirket bulunamadı.');

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.taxNumber !== undefined && { taxNumber: dto.taxNumber }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.email !== undefined && { email: dto.email }),
      },
    });
  }

  /**
   * Kredi Kartı / Ödeme Yöntemi Saklama ve Güncelleme
   */
  async updatePaymentMethod(
    tenantId: string,
    dto: {
      cardHolder: string;
      cardNumber: string; // ör: "4543 1234 5678 4242"
      cardExpiry: string; // ör: "12/28"
      autoBillingEnabled?: boolean;
    },
  ) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Şirket bulunamadı.');

    const cleanCardNo = (dto.cardNumber || '').replace(/\s+/g, '');
    const maskedCard = cleanCardNo.length >= 4 
      ? `**** **** **** ${cleanCardNo.slice(-4)}`
      : '**** **** **** 4242';

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        paymentCardHolder: dto.cardHolder,
        paymentCardMasked: maskedCard,
        paymentCardExpiry: dto.cardExpiry,
        ...(dto.autoBillingEnabled !== undefined && { autoBillingEnabled: dto.autoBillingEnabled }),
      },
    });
  }

  /**
   * Abonelik Yükseltme / Paket Değiştirme
   */
  async upgradeSubscription(
    tenantId: string,
    dto: {
      plan: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';
    },
  ) {
    throw new BadRequestException(
      'Canlı ödeme altyapısı entegrasyonu tamamlanana kadar doğrudan paket yükseltme teklifi devre dışıdır. Lütfen paket değişikliği için Sistem Yöneticisi (Super Admin) ile iletişime geçiniz.',
    );
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Şirket bulunamadı.');

    const PLAN_LEVELS: Record<string, number> = {
      TRIAL: 0,
      STARTER: 1,
      PROFESSIONAL: 2,
      ENTERPRISE: 3,
    };

    const currentLevel = PLAN_LEVELS[tenant.plan || 'TRIAL'] || 0;
    const targetLevel = PLAN_LEVELS[dto.plan] || 0;

    if (targetLevel < currentLevel) {
      throw new BadRequestException(
        'Paket düşürme (downgrade) işlemi şu anda desteklenmemektedir. Yalnızca mevcut paketinizden daha üst bir pakete yükseltme yapabilirsiniz.'
      );
    }

    let mrr = 0;
    let maxProjects = 1;
    if (dto.plan === 'STARTER') {
      mrr = 2990;
      maxProjects = 3;
    } else if (dto.plan === 'PROFESSIONAL') {
      mrr = 5990;
      maxProjects = 10;
    } else if (dto.plan === 'ENTERPRISE') {
      mrr = 12990;
      maxProjects = 999;
    }

    const now = new Date();
    const cycleDay = tenant.billingCycleDay || now.getDate();
    const nextDate = this.calculateNextBillingDate(tenant.nextBillingDate || tenant.licenseEndDate, cycleDay);

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        plan: dto.plan,
        mrr,
        maxProjectsAllowed: maxProjects,
        status: 'ACTIVE',
        isActive: true,
        licenseStartDate: now,
        nextBillingDate: nextDate,
        licenseEndDate: nextDate,
        billingCycleDay: cycleDay,
        lastPaymentDate: now,
        lastPaymentAmount: mrr,
        lastPaymentStatus: 'SUCCESS',
      },
    });
  }

  /**
   * Anında Ödeme Yap / Lisansı Yenile (7 Günlük Grace Period Mantığı ile)
   * KURAL: Sınırsız ön ödeme engellenmiştir. En fazla içinde bulunulan takvim yılının sonuna (31.12.YYYY) kadar ödeme yapılabilir.
   */
  async payNow(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Şirket bulunamadı.');

    const now = new Date();
    const currentYear = now.getFullYear();
    const endOfCurrentYear = new Date(currentYear, 11, 31, 23, 59, 59, 999);

    const currentDueDate = tenant.nextBillingDate || tenant.licenseEndDate;
    if (currentDueDate && new Date(currentDueDate) >= endOfCurrentYear) {
      throw new BadRequestException(
        `Fiyat güncelleme politikamız gereği en fazla içinde bulunduğunuz takvim yılının sonuna (31.12.${currentYear}) kadar ön ödeme yapabilirsiniz. Lisansınız cari yıl sonunu zaten kapsamaktadır.`,
      );
    }

    const cycleDay = tenant.billingCycleDay || 30;
    const newNextBillingDate = this.calculateNextBillingDate(tenant.nextBillingDate || tenant.licenseEndDate, cycleDay);

    if (newNextBillingDate > endOfCurrentYear) {
      throw new BadRequestException(
        `Uzatma talebiniz cari yıl sonunu (31.12.${currentYear}) aştığı için ödeme gerçekleştirilemez. Fiyat artışlarından etkilenmemek adına en fazla içinde bulunulan takvim yılının sonuna kadar ödeme yapılabilir.`,
      );
    }

    const updated = await this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        status: 'ACTIVE',
        isActive: true,
        nextBillingDate: newNextBillingDate,
        licenseEndDate: newNextBillingDate,
        gracePeriodEndDate: null,
        lastPaymentDate: now,
        lastPaymentAmount: tenant.mrr || 2990,
        lastPaymentStatus: 'SUCCESS',
      },
    });

    return {
      message: 'Ödeme başarıyla alındı. Lisansınız fatura döngünüze uygun olarak uzatıldı.',
      tenant: updated,
    };
  }

  /**
   * Sabit Fatura Döngü Gününe Göre Bir Sonraki Fatura Tarihini Hesaplayan Yardımcı Metot
   */
  private calculateNextBillingDate(currentNextBillingDate: Date | null, cycleDay: number): Date {
    const now = new Date();
    let baseDate = currentNextBillingDate ? new Date(currentNextBillingDate) : now;

    // Eğer mevcut son ödeme tarihi geçmişte ise (grace period dahil), bir sonraki ayı hedef alıyoruz
    let year = baseDate.getFullYear();
    let month = baseDate.getMonth() + 1; // Bir sonraki ay

    if (month > 11) {
      month = 0;
      year += 1;
    }

    // Hedef aydaki maksimum gün sayısını kontrol et (ör. Şubat için 28/29)
    const daysInTargetMonth = new Date(year, month + 1, 0).getDate();
    const finalDay = Math.min(cycleDay, daysInTargetMonth);

    const resultDate = new Date(year, month, finalDay, 23, 59, 59);

    // Eğer hesaplanan tarih şu andan daha geride kalıyorsa 1 ay daha ötele
    if (resultDate <= now) {
      const nextMonthDate = new Date(year, month + 1, finalDay, 23, 59, 59);
      return nextMonthDate;
    }

    return resultDate;
  }

  /**
   * Paket Yükseltme Talebi Oluşturma (Super Admin Paneline Bildirim Gönderir)
   */
  async createUpgradeRequest(user: any, dto: { requestedPlan: string }) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: user.tenantId },
    });
    if (!tenant) throw new NotFoundException('Şirket bulunamadı.');

    const request = await this.prisma.upgradeRequest.create({
      data: {
        tenantId: tenant.id,
        tenantName: tenant.name,
        requestedPlan: dto.requestedPlan,
        status: 'PENDING',
        requestedBy: user.fullName || user.email || 'Tenant Yöneticisi',
        contactEmail: tenant.email || user.email,
      },
    });

    return {
      success: true,
      message: `${dto.requestedPlan} paket yükseltme talebiniz Sistem Yöneticisine iletildi!`,
      request,
    };
  }
}
