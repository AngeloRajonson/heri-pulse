import { IsObject, IsString } from 'class-validator';

export class SimulateKpiDto {
  @IsString() formula!: string;
  @IsObject() variables!: Record<string, number | string | boolean>;
}
