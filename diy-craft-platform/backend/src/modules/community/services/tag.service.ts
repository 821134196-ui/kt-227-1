import { DataSource } from 'typeorm';
import { TagRepository } from '../repositories/tag.repository';
import { Tag } from '../entities/Tag';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';

export interface CreateTagDto {
  name: string;
  color?: string;
  sort?: number;
}

export interface UpdateTagDto {
  name?: string;
  color?: string;
  sort?: number;
}

export class TagService {
  private tagRepository: TagRepository;

  constructor(dataSource: DataSource) {
    this.tagRepository = new TagRepository(dataSource);
  }

  async findAll() {
    return this.tagRepository.findAllSorted();
  }

  async findHot(limit: number = 10) {
    return this.tagRepository.findHotTags(limit);
  }

  async findOne(id: string) {
    const tag = await this.tagRepository.findOne({ where: { id } });
    if (!tag) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '标签不存在');
    }
    return tag;
  }

  async create(dto: CreateTagDto): Promise<Tag> {
    const exists = await this.tagRepository.existsByName(dto.name);
    if (exists) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '标签名称已存在');
    }

    const tag = this.tagRepository.create({
      ...dto,
      usageCount: 0,
    });
    return this.tagRepository.save(tag);
  }

  async update(id: string, dto: UpdateTagDto): Promise<Tag> {
    const tag = await this.tagRepository.findOne({ where: { id } });
    if (!tag) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '标签不存在');
    }

    if (dto.name && dto.name !== tag.name) {
      const exists = await this.tagRepository.existsByName(dto.name, id);
      if (exists) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '标签名称已存在');
      }
    }

    Object.assign(tag, dto);
    return this.tagRepository.save(tag);
  }

  async remove(id: string): Promise<boolean> {
    const tag = await this.tagRepository.findOne({ where: { id } });
    if (!tag) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '标签不存在');
    }

    const result = await this.tagRepository.delete(id);
    return result.affected !== null && result.affected !== undefined && result.affected > 0;
  }
}
