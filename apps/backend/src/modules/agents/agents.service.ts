import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateAgentDto } from './dto/create-agent.dto';
import { UpdateAgentDto } from './dto/update-agent.dto';

@Injectable()
export class AgentsService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.agent.findMany({ orderBy: { createdAt: 'desc' } });
  }

  create(dto: CreateAgentDto) {
    return this.prisma.agent.create({ data: dto });
  }

  update(id: string, dto: UpdateAgentDto) {
    return this.prisma.agent.update({ where: { id }, data: dto });
  }

  remove(id: string) {
    return this.prisma.agent.delete({ where: { id } });
  }
}
