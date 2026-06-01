import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateActivityDto } from './dto/create-activity.dto';
import { UpdateActivityDto } from './dto/update-activity.dto';

@Injectable()
export class ActivitiesService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.activity.findMany({ orderBy: { createdAt: 'desc' } });
  }

  create(dto: CreateActivityDto) {
    return this.prisma.activity.create({ data: dto });
  }

  update(id: string, dto: UpdateActivityDto) {
    return this.prisma.activity.update({ where: { id }, data: dto });
  }

  remove(id: string) {
    return this.prisma.activity.delete({ where: { id } });
  }
}
