import { Request, Response, RequestHandler } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { parsePagination, buildPaginationResult } from '../../../common/utils/pagination';
import { UserService, PaginatedInstructors } from '../services/user.service';
import { CreateInstructorDto, UpdateInstructorDto } from '../repositories/instructor.repository';

export class InstructorController {
  private userService: UserService;

  constructor(dataSource: DataSource) {
    this.userService = new UserService(dataSource);
  }

  getInstructors: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { page, pageSize } = parsePagination(req.query);
      const result: PaginatedInstructors = await this.userService.findAllInstructors(page, pageSize);
      const paginationResult = buildPaginationResult(
        result.instructors,
        result.total,
        page,
        pageSize
      );
      return success(res, paginationResult, '获取讲师列表成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取讲师列表失败', 500);
    }
  };

  getInstructorById: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '讲师ID不能为空');
      }
      const instructor = await this.userService.findInstructorById(id);
      if (!instructor) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '讲师不存在');
      }
      return success(res, instructor, '获取讲师信息成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取讲师信息失败', 500);
    }
  };

  getInstructorByUserId: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      if (!userId) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '用户ID不能为空');
      }
      const instructor = await this.userService.findInstructorByUserId(userId);
      if (!instructor) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '该用户不是讲师');
      }
      return success(res, instructor, '获取讲师信息成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取讲师信息失败', 500);
    }
  };

  createInstructor: RequestHandler = async (req: Request, res: Response) => {
    try {
      const body = req.body as Partial<CreateInstructorDto>;
      const { userId, name, title, bio, specialties, avatar } = body;
      if (!userId) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '用户ID不能为空');
      }
      if (!name) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '姓名不能为空');
      }
      if (!title) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '职称不能为空');
      }
      const result = await this.userService.createInstructor({
        userId,
        name,
        title,
        bio,
        specialties,
        avatar,
      });
      return success(res, result, '创建讲师成功', 201);
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '创建讲师失败', 500);
    }
  };

  updateInstructor: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const body = req.body as UpdateInstructorDto;
      const { name, title, bio, specialties, avatar, teachingExperience } = body;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '讲师ID不能为空');
      }
      const result = await this.userService.updateInstructor(id, {
        name,
        title,
        bio,
        specialties,
        avatar,
        teachingExperience,
      });
      if (!result) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '讲师不存在');
      }
      return success(res, result, '更新讲师信息成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '更新讲师信息失败', 500);
    }
  };

  deleteInstructor: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '讲师ID不能为空');
      }
      const result = await this.userService.deleteInstructor(id);
      if (!result) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '讲师不存在');
      }
      return success(res, null, '删除讲师成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '删除讲师失败', 500);
    }
  };
}
