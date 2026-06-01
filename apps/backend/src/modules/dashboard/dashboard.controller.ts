import { Controller, Get } from '@nestjs/common';

@Controller('dashboard')
export class DashboardController {
  @Get('command-center')
  metrics() {
    return { sla: 96.2, occupancy: 84.7, conversion: 39.4, alerts: 3 };
  }
}
