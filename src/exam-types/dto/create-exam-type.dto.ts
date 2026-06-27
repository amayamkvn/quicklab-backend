import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsUUID,
  Min,
  Length,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateExamTypeDto {
  @IsOptional()
  @IsString()
  @Length(3, 10)
  code?: string; // Código único del examen (autogenerado)

  @IsString()
  @IsNotEmpty()
  @Length(2, 255)
  name: string; // Nombre del examen

  @IsOptional()
  @IsString()
  description?: string; // Descripción detallada

  @IsUUID()
  @IsNotEmpty()
  categoryId: string; // UUID de la categoría de examen

  @Transform(({ value }) => parseFloat(value as string))
  @Min(0)
  price: number; // Precio del examen

  @IsOptional()
  @IsString()
  @MaxLength(50)
  sample?: string; // Tipo de muestra

  @IsOptional()
  @IsString()
  normalValues?: string; // Valores normales

  @IsOptional()
  @IsString()
  @MaxLength(50)
  unit?: string; // Unidad de medida

  @IsOptional()
  @IsBoolean()
  isActive?: boolean; // Si está activo
}
