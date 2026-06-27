import {
  IsUUID,
  IsNumber,
  IsOptional,
  IsString,
  IsDateString,
} from 'class-validator';

export class CreateInvoiceDto {
  @IsUUID()
  orderId: string;

  @IsNumber()
  subtotal: number;

  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @IsNumber()
  taxAmount: number;

  @IsNumber()
  total: number;

  @IsOptional()
  @IsDateString()
  dueDate?: Date;

  @IsOptional()
  @IsString()
  notes?: string;
}
