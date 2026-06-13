import { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { CommentService } from '../services/comment.service';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';

export class CommentController {
  private commentService: CommentService;

  constructor(dataSource: DataSource) {
    this.commentService = new CommentService(dataSource);
  }

  async findByArtwork(req: Request, res: Response) {
    try {
      const { artworkId } = req.params;
      const comments = await this.commentService.findByArtwork(artworkId);
      return success(res, comments);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findMyComments(req: Request, res: Response) {
    try {
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      const comments = await this.commentService.findMyComments(String(user!.userId));
      return success(res, comments);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async create(req: Request, res: Response) {
    try {
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      const comment = await this.commentService.create(String(user!.userId), user!.role, req.body);
      return success(res, comment, '评论成功', 201);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async remove(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      await this.commentService.remove(id, String(user!.userId), user!.role);
      return success(res, null, '删除成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }
}
