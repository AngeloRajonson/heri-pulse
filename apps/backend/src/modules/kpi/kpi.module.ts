import { Module } from '@nestjs/common';
import { KpiController } from './kpi.controller';
import { KpiService } from './kpi.service';
import { AuditModule } from '../audit/audit.module';

@Module({ imports: [AuditModule], controllers: [KpiController], providers: [KpiService] })
export class KpiModule {}
