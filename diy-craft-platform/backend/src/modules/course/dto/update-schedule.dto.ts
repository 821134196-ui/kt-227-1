import { IsString, IsNumber, IsUUID, IsOptional, IsDateString, IsEnum } from 'class-validator';
import { ScheduleStatus } from '../entities/CourseSchedule';

export class UpdateScheduleDto {
  @IsUUID()
  @IsOptional()
  courseId?: string;

  @IsUUID()
  @IsOptional()
  instructorId?: string;

  @IsUUID()
  @IsOptional()
  classroomId?: string;

  @IsDateString()
  @IsOptional()
  startTime?: string;

  @IsDateString()
  @IsOptional()
  endTime?: string;

  @IsNumber()
  @IsOptional()
  maxCapacity?: number;

  @IsNumber()
  @IsOptional()
  price?: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsEnum(ScheduleStatus)
  @IsOptional()
  status?: string;
}
