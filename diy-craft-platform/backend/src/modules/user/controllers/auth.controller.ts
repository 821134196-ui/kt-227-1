import { Request, Response, RequestHandler } from 'express';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { AuthService, AuthResult, RefreshResult } from '../services/auth.service';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';

interface AuthRequest extends Request {
  user?: CurrentUserPayload;
}

export class AuthController {
  private authService: AuthService;

  constructor(dataSource: DataSource) {
    this.authService = new AuthService(dataSource);
  }

  register: RequestHandler = async (req: Request, res: Response) => {
    try {
      const registerDto = plainToInstance(RegisterDto, req.body);
      const errors = await validate(registerDto);
      if (errors.length > 0) {
        const errorMessages = errors
          .map((err) => Object.values(err.constraints || {}).join(', '))
          .join('; ');
        throw new BusinessException(ErrorCode.PARAM_ERROR, errorMessages);
      }
      if (!registerDto.phone && !registerDto.email) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '手机号或邮箱至少填写一个');
      }
      const result: AuthResult = await this.authService.register(registerDto);
      return success(res, result, '注册成功', 201);
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '注册失败', 500);
    }
  };

  login: RequestHandler = async (req: Request, res: Response) => {
    try {
      const loginDto = plainToInstance(LoginDto, req.body);
      const errors = await validate(loginDto);
      if (errors.length > 0) {
        const errorMessages = errors
          .map((err) => Object.values(err.constraints || {}).join(', '))
          .join('; ');
        throw new BusinessException(ErrorCode.PARAM_ERROR, errorMessages);
      }
      if (!loginDto.phone && !loginDto.email) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '手机号或邮箱至少填写一个');
      }
      const result: AuthResult = await this.authService.login(loginDto);
      return success(res, result, '登录成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '登录失败', 500);
    }
  };

  logout: RequestHandler = async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7);
        this.authService.logout(token);
      }
      return success(res, null, '退出登录成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '退出登录失败', 500);
    }
  };

  refreshToken: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { refreshToken } = req.body as { refreshToken?: string };
      if (!refreshToken) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, 'Refresh Token 不能为空');
      }
      const result: RefreshResult = await this.authService.refreshToken(refreshToken);
      return success(res, result, 'Token刷新成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, 'Token刷新失败', 500);
    }
  };

  getProfile: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new BusinessException(ErrorCode.UNAUTHORIZED);
      }
      const profile = await this.authService.getProfile(userId);
      if (!profile) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '用户不存在');
      }
      return success(res, profile, '获取个人信息成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取个人信息失败', 500);
    }
  };
}
