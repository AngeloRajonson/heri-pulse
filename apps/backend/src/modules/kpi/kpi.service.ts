import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateKpiDto } from './dto/create-kpi.dto';
import { UpdateKpiDto } from './dto/update-kpi.dto';
import { AuditService } from '../audit/audit.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class KpiService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  private toExpression(formula: string, variables: Record<string, number | string | boolean>) {
    let expr = formula.replace(/IF\s*\(/gi, 'if(');
    expr = expr.replace(/\bAND\b/gi, '&&').replace(/\bOR\b/gi, '||');
    for (const [k, v] of Object.entries(variables)) {
      const val = typeof v === 'string' ? `'${v}'` : String(v);
      expr = expr.replace(new RegExp(`\\b${k}\\b`, 'g'), val);
    }
    const parseIf = (s: string): string => {
      const idx = s.indexOf('if(');
      if (idx < 0) return s;
      let i = idx + 3;
      let depth = 1;
      let chunk = '';
      while (i < s.length && depth > 0) {
        const c = s[i];
        if (c === '(') depth++;
        if (c === ')') depth--;
        if (depth > 0) chunk += c;
        i++;
      }
      const parts: string[] = [];
      let acc = '';
      let lvl = 0;
      for (const c of chunk) {
        if (c === '(') lvl++;
        if (c === ')') lvl--;
        if (c === ',' && lvl === 0) { parts.push(acc.trim()); acc = ''; continue; }
        acc += c;
      }
      if (acc.trim()) parts.push(acc.trim());
      const ternary = `((${parseIf(parts[0] || 'false')}) ? (${parseIf(parts[1] || '0')}) : (${parseIf(parts[2] || '0')}))`;
      return parseIf(s.slice(0, idx) + ternary + s.slice(i));
    };
    return parseIf(expr);
  }

  simulate(formula: string, variables: Record<string, number | string | boolean>) {
    const expression = this.toExpression(formula, variables);
    if (!/^[\d\s+\-*/().<>=!&|?:'A-Za-z_%,]+$/.test(expression)) {
      throw new Error('Unsafe expression');
    }
    const result = Function(`"use strict"; return (${expression});`)();
    return { formula, expression, result };
  }

  async list() {
    return this.prisma.kpiDefinition.findMany({ where: { isArchived: false }, orderBy: { createdAt: 'desc' } });
  }

  async create(dto: CreateKpiDto, actorEmail: string) {
    const item = await this.prisma.kpiDefinition.create({ data: { ...dto, weight: dto.weight ?? 1 } });
    await this.prisma.kpiAudit.create({ data: { kpiDefinitionId: item.id, action: 'CREATE', actorEmail, payload: dto as unknown as Prisma.InputJsonValue } });
    await this.audit.log(actorEmail, 'kpi', 'create', dto);
    return item;
  }

  async update(id: string, dto: UpdateKpiDto, actorEmail: string) {
    const current = await this.prisma.kpiDefinition.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('KPI not found');
    const item = await this.prisma.kpiDefinition.update({ where: { id }, data: { ...dto, version: current.version + 1 } });
    await this.prisma.kpiAudit.create({ data: { kpiDefinitionId: id, action: 'UPDATE', actorEmail, payload: dto as unknown as Prisma.InputJsonValue } });
    await this.audit.log(actorEmail, 'kpi', 'update', { id, dto });
    return item;
  }

  async archive(id: string, actorEmail: string) {
    const item = await this.prisma.kpiDefinition.update({ where: { id }, data: { isArchived: true } });
    await this.prisma.kpiAudit.create({ data: { kpiDefinitionId: id, action: 'ARCHIVE', actorEmail } });
    await this.audit.log(actorEmail, 'kpi', 'archive', { id });
    return item;
  }

  async clone(id: string, actorEmail: string) {
    const source = await this.prisma.kpiDefinition.findUnique({ where: { id } });
    if (!source) throw new NotFoundException('KPI not found');
    const item = await this.prisma.kpiDefinition.create({
      data: {
        name: `${source.name} (Clone)`,
        activity: source.activity,
        formula: source.formula,
        objective: source.objective,
        threshold: source.threshold,
        weight: source.weight,
        version: 1
      }
    });
    await this.prisma.kpiAudit.create({ data: { kpiDefinitionId: item.id, action: 'CLONE', actorEmail, payload: { from: id } } });
    await this.audit.log(actorEmail, 'kpi', 'clone', { id });
    return item;
  }

  async snapshots(id: string) {
    return this.prisma.kpiSnapshot.findMany({ where: { kpiDefinitionId: id }, orderBy: { createdAt: 'desc' } });
  }
}
