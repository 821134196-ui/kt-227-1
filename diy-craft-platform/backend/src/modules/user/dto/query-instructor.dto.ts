import { IsOptional, IsString, IsNumberString, Min, Max } from 'class-validator';

export class QueryInstructorDto {
  @IsOptional()
  @IsString({ message: '搜索关键词必须是字符串' })
  keyword?: string;

  @IsOptional()
  @IsString({ message: '专长必须是字符串' })
  specialty?: string;

  @IsOptional()
  @IsNumberString({}, { message: '最低评分必须是数字' })
  minRating?: string;

  @IsOptional()
  @IsNumberString({}, { message: '排序字段必须是字符串' })
  sortBy?: 'rating' | 'reviewCount' | 'createdAt';

  @IsOptional()
  @IsString({ message: '排序方向必须是字符串' })
  sortOrder?: 'ASC' | 'DESC';
}
