import { Request, Response, RequestHandler } from 'express';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { parsePagination, buildPaginationResult } from '../../../common/utils/pagination';
import { UserService, PaginatedUsers } from '../services/user.service';
import { UpdateProfileDto } from '../dto/update-profile.dto';
import { UserStatus } from '../entities/User';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';

interface AuthRequest extends Request {
  user?: CurrentUserPayload;
}

export class UserController {
  private userService: UserService;

  constructor(dataSource: DataSource) {
    this.userService = new UserService(dataSource);
  }

  getUsers: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { page, pageSize } = parsePagination(req.query);
      const result: PaginatedUsers = await this.userService.findAll(page, pageSize);
      const paginationResult = buildPaginationResult(
        result.users,
        result.total,
        result.page,
        result.pageSize
      );
      return success(res, paginationResult, '获取用户列表成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取用户列表失败', 500);
    }
  };

  getUserById: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '用户ID不能为空');
      }
      const user = await this.userService.findById(id);
      if (!user) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '用户不存在');
      }
      return success(res, user, '获取用户信息成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取用户信息失败', 500);
    }
  };

  updateProfile: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new BusinessException(ErrorCode.UNAUTHORIZED);
      }
      const updateProfileDto = plainToInstance(UpdateProfileDto, req.body);
      const errors = await validate(updateProfileDto);
      if (errors.length > 0) {
        const errorMessages = errors
          .map((err) => Object.values(err.constraints || {}).join(', '))
          .join('; ');
        throw new BusinessException(ErrorCode.PARAM_ERROR, errorMessages);
      }
      const result = await this.userService.updateProfile(userId, updateProfileDto);
      if (!result) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '用户不存在');
      }
      return success(res, result, '更新个人信息成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '更新个人信息失败', 500);
    }
  };

  updateUserStatus: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body as { status?: string };
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '用户ID不能为空');
      }
      if (!status || !Object.values(UserStatus).includes(status as UserStatus)) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '用户状态不正确');
      }
      const result = await this.userService.updateStatus(id, status);
      if (!result) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '用户不存在');
      }
      return success(res, null, '更新用户状态成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '更新用户状态失败', 500);
    }
  };

  deleteUser: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '用户ID不能为空');
      }
      const result = await this.userService.delete(id);
      if (!result) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '用户不存在');
      }
      return success(res, null, '删除用户成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '删除用户失败', 500);
    }
  };
}
