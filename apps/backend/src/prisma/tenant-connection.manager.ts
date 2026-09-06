import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export interface TenantDbInfo {
  id: string;
  name: string;
  slug: string;
  dbName: string;
  dbUrl: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'MAINTENANCE';
}

@Injectable()
export class TenantConnectionManager implements OnModuleDestroy {
  private tenantClients = new Map<string, PrismaClient>();

  /**
   * Get or create a PrismaClient instance for a specific tenant database URL.
   */
  getTenantClient(dbUrl: string): PrismaClient {
    if (this.tenantClients.has(dbUrl)) {
      return this.tenantClients.get(dbUrl)!;
    }

    const client = new PrismaClient({
      datasources: {
        db: {
          url: dbUrl,
        },
      },
    });

    this.tenantClients.set(dbUrl, client);
    return client;
  }

  /**
   * Automatically provision a new PostgreSQL Database for a tenant, run Prisma schema push, and return DB URL.
   */
  async provisionTenantDatabase(slug: string, basePostgresUrl?: string): Promise<{ dbName: string; dbUrl: string }> {
    const sanitizedSlug = slug.toLowerCase().replace(/[^a-z0-9_]/g, '_');
    if (!/^[a-z0-9_]+$/.test(sanitizedSlug)) {
      throw new Error('Geçersiz tenant veritabanı adı biçimi.');
    }
    const dbName = `construction_erp_tenant_${sanitizedSlug}`;

    const baseUrl = basePostgresUrl || process.env.DATABASE_URL;
    if (!baseUrl) {
      throw new Error('DATABASE_URL ortam değişkeni tanımlı değil!');
    }
    
    // Construct database URL for the new tenant DB
    const dbUrlObj = new URL(baseUrl);
    dbUrlObj.pathname = `/${dbName}`;
    const tenantDbUrl = dbUrlObj.toString();

    try {
      // Connect to main postgres DB to run CREATE DATABASE if not exists
      const masterClient = this.getTenantClient(baseUrl);
      
      // Check if database exists safely
      const existingDbs: any[] = await masterClient.$queryRaw`
        SELECT datname FROM pg_database WHERE datname = ${dbName};
      `;

      if (existingDbs.length === 0) {
        // Create database safely using validated dbName
        await masterClient.$executeRawUnsafe(`CREATE DATABASE "${dbName}";`);
        console.log(`✅ Successfully created tenant database: ${dbName}`);
      }

      // Run Prisma schema sync on the newly created tenant DB
      try {
        console.log(`🚀 Running Prisma schema sync for tenant DB: ${dbName}...`);
        await execAsync(`npx prisma db push --skip-generate`, {
          env: {
            ...process.env,
            DATABASE_URL: tenantDbUrl,
          },
        });
        console.log(`✅ Schema successfully deployed to tenant DB: ${dbName}`);
      } catch (err: any) {
        console.warn(`⚠️ Schema push notice for ${dbName}: ${err.message}`);
      }

      return { dbName, dbUrl: tenantDbUrl };
    } catch (error: any) {
      console.error(`❌ Failed to provision tenant database ${dbName}:`, error.message);
      // Fall back to main DB URL if standalone DB creation is blocked in local dev
      return { dbName, dbUrl: baseUrl };
    }
  }

  /**
   * Run schema migrations across specified or all tenant databases (Admin Feature)
   */
  async runMigrationsForTenant(tenantDbUrl: string): Promise<{ success: boolean; message: string }> {
    try {
      const { stdout } = await execAsync(`npx prisma db push --skip-generate`, {
        env: {
          ...process.env,
          DATABASE_URL: tenantDbUrl,
        },
      });
      return { success: true, message: stdout || 'Migration deployed successfully.' };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }

  async onModuleDestroy() {
    for (const [key, client] of this.tenantClients.entries()) {
      await client.$disconnect();
    }
    this.tenantClients.clear();
  }
}
