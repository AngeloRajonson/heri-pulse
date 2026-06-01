import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { Prisma } from '@prisma/client';

@Injectable()
export class ReportingService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureDir() {
    const dir = path.join(process.cwd(), 'exports');
    await fs.mkdir(dir, { recursive: true });
    return dir;
  }

  async generate(type: 'csv' | 'xlsx' | 'pdf', requestedBy: string, filters?: Record<string, unknown>) {
    const job = await this.prisma.reportJob.create({
      data: {
        type,
        status: 'PROCESSING',
        requestedBy,
        filters: (filters ?? {}) as Prisma.InputJsonValue
      }
    });
    const data = await this.prisma.agent.findMany({ take: 200, orderBy: { createdAt: 'desc' } });
    const dir = await this.ensureDir();
    const filename = `report-${job.id}.${type}`;
    const filepath = path.join(dir, filename);

    if (type === 'csv') {
      const header = 'matricule,fullName,email,activity,team,score\n';
      const rows = data.map((d) => `${d.matricule},${d.fullName},${d.email},${d.activity},${d.team},${d.score}`).join('\n');
      await fs.writeFile(filepath, header + rows, 'utf8');
    }

    if (type === 'xlsx') {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('Agents');
      ws.columns = [
        { header: 'Matricule', key: 'matricule', width: 16 },
        { header: 'Name', key: 'fullName', width: 24 },
        { header: 'Email', key: 'email', width: 28 },
        { header: 'Activity', key: 'activity', width: 20 },
        { header: 'Team', key: 'team', width: 12 },
        { header: 'Score', key: 'score', width: 10 }
      ];
      ws.addRows(data);
      await wb.xlsx.writeFile(filepath);
    }

    if (type === 'pdf') {
      await new Promise<void>((resolve) => {
        const doc = new PDFDocument({ margin: 32 });
        const stream = require('node:fs').createWriteStream(filepath);
        doc.pipe(stream);
        doc.fontSize(18).text('HERi Pulse - Executive Report');
        doc.moveDown().fontSize(12).text(`Records: ${data.length}`);
        doc.moveDown();
        data.slice(0, 50).forEach((row) => doc.text(`${row.matricule} | ${row.fullName} | ${row.activity} | ${row.score}`));
        doc.end();
        stream.on('finish', () => resolve());
      });
    }

    return this.prisma.reportJob.update({ where: { id: job.id }, data: { status: 'READY', filename } });
  }
}
