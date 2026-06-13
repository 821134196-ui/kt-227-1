import { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { ArtworkService } from '../services/artwork.service';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';

export class ArtworkController {
  private artworkService: ArtworkService;

  constructor(dataSource: DataSource) {
    this.artworkService = new ArtworkService(dataSource);
  }

  async findAll(req: Request, res: Response) {
    try {
      const query = req.query as any;
      const result = await this.artworkService.findAll(query);
      return success(res, result);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findOne(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const artwork = await this.artworkService.findOne(id);
      return success(res, artwork);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findMyArtworks(req: Request, res: Response) {
    try {
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      const artworks = await this.artworkService.findMyArtworks(String(String(user!.userId)));
      return success(res, artworks);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findByCourse(req: Request, res: Response) {
    try {
      const { courseId } = req.params;
      const artworks = await this.artworkService.findByCourse(courseId);
      return success(res, artworks);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findPending(req: Request, res: Response) {
    try {
      const artworks = await this.artworkService.findPending();
      return success(res, artworks);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async create(req: Request, res: Response) {
    try {
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      const artwork = await this.artworkService.create(String(user!.userId), req.body);
      return success(res, artwork, '创建成功', 201);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      const artwork = await this.artworkService.update(id, String(user!.userId), user!.role, req.body);
      return success(res, artwork);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async remove(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      await this.artworkService.remove(id, String(user!.userId), user!.role);
      return success(res, null, '删除成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async approve(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      const artwork = await this.artworkService.approve(id, String(user!.userId), user!.role);
      return success(res, artwork, '审核通过');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async reject(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      const artwork = await this.artworkService.reject(id, String(user!.userId), user!.role);
      return success(res, artwork, '已拒绝');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async like(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      const result = await this.artworkService.like(id, String(user!.userId));
      return success(res, result);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async checkLiked(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      const liked = await this.artworkService.checkLiked(id, String(user!.userId));
      return success(res, { liked });
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }
}
