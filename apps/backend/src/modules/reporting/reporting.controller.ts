import { Controller, Get, Param, Query, Res } from '@nestjs/common';
import { ReportingService } from './services/reporting.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Response } from 'express';
import * as path from 'node:path';

@Controller('reporting')
export class ReportingController {
  constructor(
    private readonly reportingService: ReportingService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
    private readonly prisma: PrismaService
  ) {}

  @Get('jobs')
  jobs() {
    return this.prisma.reportJob.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
  }

  @Get('export')
  async export(@Query('type') type = 'csv', @Query('email') email = '') {
    const normalized = (type.toLowerCase() as 'csv' | 'xlsx' | 'pdf');
    const result = await this.reportingService.generate(normalized, 'system@heri.mg');
    await this.audit.log('system@heri.mg', 'reporting', 'export', { type: normalized, reportId: result.id });
    if (email) {
      await this.notifications.send(email, 'HERi Pulse report ready', `<p>Your ${normalized.toUpperCase()} report is ready: ${result.filename}</p>`);
      await this.audit.log('system@heri.mg', 'notifications', 'email_report_ready', { email, reportId: result.id });
    }
    return { queued: false, ready: true, result };
  }

  @Get('download/:filename')
  download(@Param('filename') filename: string, @Res() res: Response) {
    const safe = path.basename(filename);
    const full = path.join(process.cwd(), 'exports', safe);
    return res.download(full);
  }
}
