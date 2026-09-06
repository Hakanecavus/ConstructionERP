import { Injectable, NestMiddleware, BadRequestException, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { TenantConnectionManager } from '../prisma/tenant-connection.manager';

export interface TenantContext {
  id: string;
  name: string;
  slug: string;
  subdomain: string;
  dbName?: string;
  dbUrl?: string;
  status: string;
}

declare global {
  namespace Express {
    interface Request {
      tenant?: TenantContext;
      tenantPrisma?: any;
    }
  }
}

@Injectable()
export class TenantResolverMiddleware implements NestMiddleware {
  constructor(
    private prisma: PrismaService,
    private tenantManager: TenantConnectionManager,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    // Extract subdomain from header or Host
    let subdomainSlug = (req.headers['x-tenant-subdomain'] as string) || '';

    if (!subdomainSlug && req.headers.host) {
      const hostParts = req.headers.host.split(':');
      const hostname = hostParts[0];
      const domainParts = hostname.split('.');
      if (domainParts.length > 2 && domainParts[0] !== 'www' && domainParts[0] !== 'admin') {
        subdomainSlug = domainParts[0];
      }
    }

    if (subdomainSlug) {
      const tenant = await this.prisma.tenant.findFirst({
        where: {
          OR: [{ slug: subdomainSlug }, { id: subdomainSlug }],
        },
      });

      if (tenant) {
        if (!tenant.isActive) {
          throw new BadRequestException('Bu şirket hesabı dondurulmuştur veya erişime kapalıdır.');
        }

        const sanitizedSlug = tenant.slug || subdomainSlug;
        const dbName = `construction_erp_tenant_${sanitizedSlug.replace(/[^a-z0-9_]/g, '_')}`;
        
        const baseUrl = process.env.DATABASE_URL;
        if (baseUrl) {
          const dbUrlObj = new URL(baseUrl);
          dbUrlObj.pathname = `/${dbName}`;
          const tenantDbUrl = dbUrlObj.toString();

          req.tenant = {
            id: tenant.id,
            name: tenant.name,
            slug: sanitizedSlug,
            subdomain: `${sanitizedSlug}.erp.com`,
            dbName,
            dbUrl: tenantDbUrl,
            status: tenant.isActive ? 'ACTIVE' : 'SUSPENDED',
          };

          try {
            req.tenantPrisma = this.tenantManager.getTenantClient(tenantDbUrl);
          } catch (err) {
            req.tenantPrisma = this.prisma;
          }
        } else {
          req.tenantPrisma = this.prisma;
        }
      } else {
        throw new NotFoundException(`"${subdomainSlug}" adında kayıtlı bir şirket hesabı (subdomain) bulunamadı.`);
      }
    }

    // Default fallback to main PrismaService if no subdomain specified or dev environment
    if (!req.tenantPrisma) {
      req.tenantPrisma = this.prisma;
    }

    next();
  }
}
