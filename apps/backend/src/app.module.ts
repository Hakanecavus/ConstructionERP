import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProjectsModule } from './projects/projects.module';
import { ConcreteSlipsModule } from './concrete-slips/concrete-slips.module';
import { DailyReportsModule } from './daily-reports/daily-reports.module';
import { MaterialRequisitionsModule } from './material-requisitions/material-requisitions.module';
import { PersonnelModule } from './personnel/personnel.module';
import { TasksModule } from './tasks/tasks.module';
import { AdminModule } from './admin/admin.module';
import { TenantsModule } from './tenants/tenants.module';
import { PlansModule } from './plans/plans.module';
import { HseInspectionsModule } from './hse-inspections/hse-inspections.module';
import { InventoryItemsModule } from './inventory-items/inventory-items.module';
import { TenantResolverMiddleware } from './auth/tenant-resolver.middleware';
import { RateLimiterMiddleware } from './auth/rate-limiter.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    ProjectsModule,
    ConcreteSlipsModule,
    DailyReportsModule,
    MaterialRequisitionsModule,
    PersonnelModule,
    TasksModule,
    AdminModule,
    TenantsModule,
    PlansModule,
    HseInspectionsModule,
    InventoryItemsModule,
  ],
  providers: [RateLimiterMiddleware],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantResolverMiddleware).forRoutes('*');
    consumer
      .apply(RateLimiterMiddleware)
      .forRoutes(
        { path: 'auth/login', method: RequestMethod.POST },
        { path: 'auth/register', method: RequestMethod.POST },
        { path: 'auth/demo-login', method: RequestMethod.POST },
      );
  }
}
