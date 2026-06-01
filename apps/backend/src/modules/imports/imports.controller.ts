import { Controller, Post, Body } from '@nestjs/common';

@Controller('imports')
export class ImportsController {
  @Post('preview-mapping')
  preview(@Body() body: Record<string, unknown>) {
    return { ok: true, mapping: body, duplicates: 0, errors: [] };
  }
}
