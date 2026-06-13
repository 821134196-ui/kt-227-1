import { IsOptional, IsString, MaxLength, IsEnum, IsDateString } from 'class-validator';
import { Gender } from '../entities/UserProfile';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: '用户名长度不能超过50位' })
  username?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: '头像URL长度不能超过500位' })
  avatar?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50, { message: '真实姓名长度不能超过50位' })
  realName?: string;

  @IsOptional()
  @IsEnum(Gender, { message: '性别类型不正确' })
  gender?: string;

  @IsOptional()
  @IsDateString({}, { message: '生日格式不正确' })
  birthday?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: '地址长度不能超过500位' })
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000, { message: '个人简介长度不能超过1000位' })
  bio?: string;
}
