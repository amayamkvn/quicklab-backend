import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsOptional, IsString, IsBoolean } from 'class-validator';
import { CreateResultDto } from './create-result.dto';
import { ResultStatus } from '../entities/result.entity';

export class UpdateResultDto extends PartialType(CreateResultDto) {
  @IsOptional()
  @IsEnum(ResultStatus)
  status?: ResultStatus;

  @IsOptional()
  @IsString()
  interpretation?: string;

  @IsOptional()
  @IsBoolean()
  isDelivered?: boolean;
}
