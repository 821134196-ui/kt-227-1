import { IsString, IsEnum, IsUUID, IsOptional, IsDateString } from 'class-validator';
import { ScheduleStatus } from '../entities/CourseSchedule';

export class QueryScheduleDto {
  @IsUUID()
  @IsOptional()
  courseId?: string;

  @IsUUID()
  @IsOptional()
  classroomId?: string;

  @IsUUID()
  @IsOptional()
  instructorId?: string;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsEnum(ScheduleStatus)
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  viewType: string = 'month';
}
