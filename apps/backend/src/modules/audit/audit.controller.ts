import { Controller, Get, Query } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Controller('audit')
export class AuditController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('logs')
  logs(@Query('module') module?: string) {
    return this.prisma.auditLog.findMany({
      where: module ? { module } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 300
    });
  }
}
