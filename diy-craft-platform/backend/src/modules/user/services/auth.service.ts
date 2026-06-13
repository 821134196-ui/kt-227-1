import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { DataSource } from 'typeorm';
import { config } from '../../../config';
import { User, UserStatus } from '../entities/User';
import { UserRepository } from '../repositories/user.repository';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';

export interface AuthPayload {
  userId: string;
  phone?: string;
  email?: string;
  username: string;
  role: string;
}

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: Omit<User, 'password'>;
}

export interface RefreshResult {
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  private userRepository: UserRepository;
  private tokenBlacklist: Set<string> = new Set();

  constructor(dataSource: DataSource) {
    this.userRepository = new UserRepository(dataSource);
  }

  async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return bcrypt.hash(password, saltRounds);
  }

  async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  generateAccessToken(payload: AuthPayload): string {
    return jwt.sign(payload as object, config.jwt.secret as jwt.Secret, {
      expiresIn: config.jwt.expiresIn as any,
    });
  }

  generateRefreshToken(payload: AuthPayload): string {
    return jwt.sign(payload as object, config.jwt.secret as jwt.Secret, {
      expiresIn: config.jwt.refreshExpiresIn as any,
    });
  }

  verifyToken(token: string): AuthPayload | null {
    try {
      if (this.tokenBlacklist.has(token)) {
        return null;
      }
      return jwt.verify(token, config.jwt.secret) as AuthPayload;
    } catch {
      return null;
    }
  }

  async register(registerDto: RegisterDto): Promise<AuthResult> {
    if (!registerDto.phone && !registerDto.email) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '手机号或邮箱至少填写一个');
    }
    if (registerDto.phone) {
      const existsByPhone = await this.userRepository.existsByPhone(registerDto.phone);
      if (existsByPhone) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '该手机号已被注册');
      }
    }
    if (registerDto.email) {
      const existsByEmail = await this.userRepository.existsByEmail(registerDto.email);
      if (existsByEmail) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '该邮箱已被注册');
      }
    }
    const hashedPassword = await this.hashPassword(registerDto.password);
    const user = await this.userRepository.createUser(registerDto, hashedPassword);
    const { password, ...userWithoutPassword } = user;
    const payload: AuthPayload = {
      userId: user.id,
      phone: user.phone,
      email: user.email,
      username: user.username,
      role: user.role,
    };
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
      user: userWithoutPassword,
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResult> {
    if (!loginDto.phone && !loginDto.email) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '手机号或邮箱至少填写一个');
    }
    const user = await this.userRepository.findByPhoneOrEmail(loginDto.phone, loginDto.email);
    if (!user) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '用户不存在');
    }
    if (user.status !== UserStatus.ACTIVE) {
      throw new BusinessException(ErrorCode.FORBIDDEN, '用户账号已被禁用');
    }
    const isPasswordValid = await this.comparePassword(loginDto.password, user.password);
    if (!isPasswordValid) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '密码错误');
    }
    const { password, ...userWithoutPassword } = user;
    const payload: AuthPayload = {
      userId: user.id,
      phone: user.phone,
      email: user.email,
      username: user.username,
      role: user.role,
    };
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
      user: userWithoutPassword,
    };
  }

  logout(token: string): void {
    this.tokenBlacklist.add(token);
  }

  async refreshToken(refreshToken: string): Promise<RefreshResult> {
    const payload = this.verifyToken(refreshToken);
    if (!payload) {
      throw new BusinessException(ErrorCode.UNAUTHORIZED, 'Refresh Token 无效或已过期');
    }
    const user = await this.userRepository.findOne({ where: { id: payload.userId } });
    if (!user) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '用户不存在');
    }
    if (user.status !== UserStatus.ACTIVE) {
      throw new BusinessException(ErrorCode.FORBIDDEN, '用户账号已被禁用');
    }
    const newPayload: AuthPayload = {
      userId: user.id,
      phone: user.phone,
      email: user.email,
      username: user.username,
      role: user.role,
    };
    return {
      accessToken: this.generateAccessToken(newPayload),
      refreshToken: this.generateRefreshToken(newPayload),
    };
  }

  async getProfile(userId: string): Promise<Omit<User, 'password'> | null> {
    const user = await this.userRepository.findByIdWithProfile(userId);
    if (!user) {
      return null;
    }
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}
