import {
  IsString,
  IsUUID,
  IsArray,
  ValidateNested,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class OrderExamDto {
  @IsUUID()
  examTypeId: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateOrderDto {
  @IsUUID()
  patientId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderExamDto)
  exams: OrderExamDto[];

  @IsOptional()
  @IsString()
  observations?: string;
}

