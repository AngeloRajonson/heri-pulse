import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './common/prisma/prisma.module';
import { RolesGuard } from './common/guards/roles.guard';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { KpiModule } from './modules/kpi/kpi.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { SyncModule } from './modules/sync/sync.module';
import { AuditModule } from './modules/audit/audit.module';
import { AgentsModule } from './modules/agents/agents.module';
import { PlanningModule } from './modules/planning/planning.module';
import { QaModule } from './modules/qa/qa.module';
import { ReportingModule } from './modules/reporting/reporting.module';
import { AlertsModule } from './modules/alerts/alerts.module';
import { WallboardModule } from './modules/wallboard/wallboard.module';
import { ImportsModule } from './modules/imports/imports.module';
import { ActivitiesModule } from './modules/activities/activities.module';
import { AuditInterceptor } from './common/guards/audit.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env']
    }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    PrismaModule,
    AuthModule,
    UsersModule,
    KpiModule,
    DashboardModule,
    SyncModule,
    AuditModule,
    AgentsModule,
    PlanningModule,
    QaModule,
    ReportingModule,
    AlertsModule,
    WallboardModule,
    ImportsModule,
    ActivitiesModule
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor }
  ]
})
export class AppModule {}

