import { Controller, Get, Post, Body } from '@nestjs/common';

@Controller('qa')
export class QaController {
  @Get('coaching') coaching() { return { pipeline: ['scheduled', 'in-progress', 'completed'] }; }
  @Post('evaluate') evaluate(@Body() dto: Record<string, unknown>) { return { scored: true, dto }; }
}
