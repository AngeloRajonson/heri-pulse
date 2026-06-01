import { Controller, Get, Post } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';

@Controller('sync')
export class SyncController {
  private readonly interval: number;

  constructor(private readonly config: ConfigService) {
    this.interval = Number(this.config.get('SHAREPOINT_SYNC_INTERVAL_MINUTES') || 5);
  }

  @Get('status')
  status() {
    return { source: 'SharePoint Excel', intervalMinutes: this.interval, healthy: true, lastRun: new Date().toISOString() };
  }

  @Post('run')
  run() {
    return { queued: true, source: 'sharepoint-excel' };
  }

  @Cron(CronExpression.EVERY_5_MINUTES)
  autoSync() {
    // Placeholder for Microsoft Graph + SharePoint + Excel parsing job.
    return;
  }
}
