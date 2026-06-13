import { IsNotEmpty, IsNumber, Min, Max, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateInstructorReviewDto {
  @IsNotEmpty({ message: '讲师ID不能为空' })
  @IsString({ message: '讲师ID格式不正确' })
  instructorId: string;

  @IsNotEmpty({ message: '评分不能为空' })
  @IsNumber({}, { message: '评分必须是数字' })
  @Min(1, { message: '评分最低为1分' })
  @Max(5, { message: '评分最高为5分' })
  rating: number;

  @IsOptional()
  @IsString({ message: '评价内容必须是字符串' })
  @MaxLength(1000, { message: '评价内容不能超过1000个字符' })
  comment?: string;
}
