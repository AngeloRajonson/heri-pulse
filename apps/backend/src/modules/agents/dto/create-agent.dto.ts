import { IsEmail, IsNumber, IsString } from 'class-validator';

export class CreateAgentDto {
  @IsString() matricule!: string;
  @IsString() fullName!: string;
  @IsEmail() email!: string;
  @IsString() activity!: string;
  @IsString() team!: string;
  @IsNumber() score!: number;
}
