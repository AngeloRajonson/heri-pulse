import { Controller, Get, Post, Body } from '@nestjs/common';

@Controller('planning')
export class PlanningController {
  @Get() list() { return { views: ['day', 'week', 'month'] }; }
  @Post('shift') createShift(@Body() dto: Record<string, unknown>) { return { ok: true, dto }; }
}
