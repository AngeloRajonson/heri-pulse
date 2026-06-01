import { Controller, Get } from '@nestjs/common';

@Controller('alerts')
export class AlertsController {
  @Get() list() {
    return { critical: 1, warning: 2, info: 4 };
  }
}
