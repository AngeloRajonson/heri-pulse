import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateKpiDto {
  @IsString() name!: string;
  @IsString() activity!: string;
  @IsString() formula!: string;
  @IsNumber() objective!: number;
  @IsNumber() threshold!: number;
  @IsOptional() @IsNumber() @Min(0) weight?: number;
}
