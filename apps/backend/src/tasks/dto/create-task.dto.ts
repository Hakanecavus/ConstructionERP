import { IsString, IsNotEmpty, IsOptional, IsArray } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  projectId: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  assignedType?: string;

  @IsArray()
  @IsOptional()
  assignedWorkerNames?: string[];

  @IsString()
  @IsOptional()
  subcontractorName?: string;

  @IsString()
  @IsNotEmpty()
  targetDate: string;

  @IsString()
  @IsOptional()
  priority?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  completionNotes?: string;

  @IsString()
  @IsOptional()
  completionPhotoUrl?: string;

  @IsArray()
  @IsOptional()
  architectNotes?: string[];
}
