import { IsOptional, IsString, MinLength, MaxLength, IsEmail, IsPhoneNumber, IsEnum } from 'class-validator';
import { UserRole } from '../entities/User';

export class RegisterDto {
  @IsOptional()
  @IsPhoneNumber('CN', { message: '手机号格式不正确' })
  phone?: string;

  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string;

  @IsString()
  @MinLength(6, { message: '密码长度不能少于6位' })
  @MaxLength(50, { message: '密码长度不能超过50位' })
  password: string;

  @IsString()
  @MinLength(2, { message: '用户名长度不能少于2位' })
  @MaxLength(50, { message: '用户名长度不能超过50位' })
  username: string;

  @IsOptional()
  @IsEnum(UserRole, { message: '角色类型不正确' })
  role?: string;
}
