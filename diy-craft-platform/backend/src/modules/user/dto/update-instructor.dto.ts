import { IsOptional, IsString, MaxLength, IsInt, Min, Max, IsArray } from 'class-validator';

export class UpdateInstructorDto {
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: '姓名长度不能超过100位' })
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255, { message: '头像URL长度不能超过255位' })
  avatar?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255, { message: '职称长度不能超过255位' })
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000, { message: '简介长度不能超过2000位' })
  bio?: string;

  @IsOptional()
  @IsArray({ message: '专长必须是数组' })
  specialties?: string[];

  @IsOptional()
  @IsInt({ message: '教学经验必须是整数' })
  @Min(0, { message: '教学经验不能小于0' })
  @Max(100, { message: '教学经验不能超过100年' })
  teachingExperience?: number;
}
