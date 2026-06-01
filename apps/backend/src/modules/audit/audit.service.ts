import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  log(actorEmail: string, module: string, action: string, payload?: unknown) {
    return this.prisma.auditLog.create({ data: { actorEmail, module, action, payload: payload as object | undefined } });
  }
}
