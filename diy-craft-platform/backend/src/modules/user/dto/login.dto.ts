import { IsOptional, IsString } from 'class-validator';

export class LoginDto {
  @IsOptional()
  phone?: string;

  @IsOptional()
  email?: string;

  @IsString()
  password: string;
}
