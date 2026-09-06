import { IsString, IsNotEmpty, IsOptional, IsNumber, IsEnum } from 'class-validator';
import { ConcreteClass } from '@prisma/client';

export class CreateConcreteSlipDto {
  @IsString()
  @IsNotEmpty()
  projectId: string;

  @IsString()
  @IsNotEmpty()
  slipNumber: string;

  @IsString()
  @IsNotEmpty()
  supplierName: string;

  @IsEnum(ConcreteClass)
  @IsOptional()
  concreteClass?: ConcreteClass;

  @IsString()
  @IsOptional()
  slump?: string;

  @IsNotEmpty()
  volume: number | string;

  @IsString()
  @IsNotEmpty()
  elementName: string;

  @IsString()
  @IsOptional()
  mixerPlate?: string;

  @IsString()
  @IsOptional()
  pumpPlate?: string;

  @IsString()
  @IsOptional()
  pourDate?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
