import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
declare const process: any;

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Create System Admin Tenant
  const rootTenant = await prisma.tenant.upsert({
    where: { id: 'root-admin-tenant' },
    update: {},
    create: {
      id: 'root-admin-tenant',
      name: 'ConstructERP SaaS Platform',
      slug: 'admin',
      email: 'admin@constructerp.com',
      phone: '+905550000000',
    },
  });

  // 2. Create Super Admin User
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@constructerp.com' },
    update: {
      password: hashedPassword,
      role: Role.SUPER_ADMIN,
    },
    create: {
      id: 'super-admin-user-id',
      tenantId: rootTenant.id,
      email: 'admin@constructerp.com',
      fullName: 'Süper Admin',
      password: hashedPassword,
      role: Role.SUPER_ADMIN,
    },
  });

  // 3. Create initial demo tenant: Test İnşaat A.Ş. (Demo)
  const testTenantSlug = 'demo-insaat';
  const testTenant = await prisma.tenant.upsert({
    where: { slug: testTenantSlug },
    update: {
      email: 'demo@constructerp.com',
    },
    create: {
      id: '723270cf-589f-4b33-b134-a4b1cc78045c',
      name: 'Test İnşaat A.Ş. (Demo)',
      slug: testTenantSlug,
      email: 'demo@constructerp.com',
      phone: '+90 532 000 0000',
      plan: 'ENTERPRISE',
      mrr: 12990,
      maxProjectsAllowed: 999,
    },
  });

  const testUserPassword = await bcrypt.hash('123456', 10);
  await prisma.user.upsert({
    where: { email: 'demo@constructerp.com' },
    update: {
      password: testUserPassword,
      tenantId: testTenant.id,
    },
    create: {
      id: 'f74d9843-9a27-4601-a844-b9051c2e0f0f',
      tenantId: testTenant.id,
      email: 'demo@constructerp.com',
      fullName: 'Demo Test Kullanıcısı',
      password: testUserPassword,
      role: Role.TENANT_ADMIN,
    },
  });

  console.log('✅ Database seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
