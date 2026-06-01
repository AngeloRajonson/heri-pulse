import { Controller, Get } from '@nestjs/common';

@Controller('wallboard')
export class WallboardController {
  @Get('live')
  live() {
    return { ready: true, mode: 'supervision', refreshSeconds: 5 };
  }
}
