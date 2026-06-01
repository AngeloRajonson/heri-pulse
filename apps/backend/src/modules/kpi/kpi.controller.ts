import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { KpiService } from './kpi.service';
import { CreateKpiDto } from './dto/create-kpi.dto';
import { UpdateKpiDto } from './dto/update-kpi.dto';
import { SimulateKpiDto } from './dto/simulate-kpi.dto';

@Controller('kpis')
export class KpiController {
  constructor(private readonly kpiService: KpiService) {}

  @Get() list() { return this.kpiService.list(); }
  @Post() create(@Body() dto: CreateKpiDto) { return this.kpiService.create(dto, 'system@heri.mg'); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateKpiDto) { return this.kpiService.update(id, dto, 'system@heri.mg'); }
  @Delete(':id') remove(@Param('id') id: string) { return this.kpiService.archive(id, 'system@heri.mg'); }
  @Post('simulate') simulate(@Body() dto: SimulateKpiDto) { return this.kpiService.simulate(dto.formula, dto.variables); }
  @Post('clone') clone(@Body() body: { id: string }) { return this.kpiService.clone(body.id, 'system@heri.mg'); }
  @Post('archive') archive(@Body() body: { id: string }) { return this.kpiService.archive(body.id, 'system@heri.mg'); }
  @Post('update') updateLegacy(@Body() body: { id: string; dto: UpdateKpiDto }) { return this.kpiService.update(body.id, body.dto, 'system@heri.mg'); }
  @Get('snapshots') snapshots(@Query('id') id: string) { return this.kpiService.snapshots(id); }
}
