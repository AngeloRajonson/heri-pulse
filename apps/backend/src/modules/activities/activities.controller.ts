import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { CreateActivityDto } from './dto/create-activity.dto';
import { UpdateActivityDto } from './dto/update-activity.dto';

@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activities: ActivitiesService) {}

  @Get() list() { return this.activities.list(); }
  @Post() create(@Body() dto: CreateActivityDto) { return this.activities.create(dto); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateActivityDto) { return this.activities.update(id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.activities.remove(id); }
}
