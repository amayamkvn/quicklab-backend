import { IsUUID, IsOptional, IsString } from 'class-validator';

export class CreateResultDto {
  @IsUUID()
  patientId: string;

  @IsUUID()
  orderId: string;

  @IsUUID()
  examTypeId: string;

  @IsOptional()
  results?: any;

  @IsOptional()
  @IsString()
  observations?: string;
}
