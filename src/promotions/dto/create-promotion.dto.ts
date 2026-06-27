import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsBoolean,
  Min,
  Max,
  Length,
  ValidateIf,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { PromotionType } from '../entities/promotion.entity';

export class CreatePromotionDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(PromotionType)
  type: PromotionType;

  @ValidateIf((o: CreatePromotionDto) => o.type === PromotionType.PERCENTAGE)
  @Transform(({ value }) => parseFloat(value as string))
  @Min(0)
  @Max(100)
  discountPercentage?: number;

  @ValidateIf((o: CreatePromotionDto) => o.type === PromotionType.FIXED_AMOUNT)
  @Transform(({ value }) => parseFloat(value as string))
  @Min(0)
  discountAmount?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
