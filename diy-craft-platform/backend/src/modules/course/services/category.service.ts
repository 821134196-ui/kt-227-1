import { DataSource } from 'typeorm';
import { CategoryRepository } from '../repositories/category.repository';
import { CourseCategory } from '../entities/CourseCategory';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';

export interface CreateCategoryDto {
  name: string;
  slug?: string;
  description?: string;
  icon?: string;
  sort?: number;
}

export interface UpdateCategoryDto {
  name?: string;
  slug?: string;
  description?: string;
  icon?: string;
  sort?: number;
}

export class CategoryService {
  private categoryRepository: CategoryRepository;

  constructor(dataSource: DataSource) {
    this.categoryRepository = new CategoryRepository(dataSource);
  }

  async findAll() {
    return this.categoryRepository.findAllWithCourses();
  }

  async findTree() {
    return this.categoryRepository.findTree();
  }

  async findOne(id: string) {
    const category = await this.categoryRepository.findByIdWithCourses(id);
    if (!category) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '分类不存在');
    }
    return category;
  }

  async getStats() {
    const categories = await this.categoryRepository.findAllWithCourses();
    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      courseCount: category.courses?.length || 0,
    }));
  }

  async create(dto: CreateCategoryDto): Promise<CourseCategory> {
    const exists = await this.categoryRepository.existsByName(dto.name);
    if (exists) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '分类名称已存在');
    }
    const category = this.categoryRepository.create({
      ...dto,
      sort: dto.sort || 0,
    });
    return this.categoryRepository.save(category);
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<CourseCategory> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '分类不存在');
    }
    if (dto.name && dto.name !== category.name) {
      const exists = await this.categoryRepository.existsByName(dto.name, id);
      if (exists) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '分类名称已存在');
      }
    }
    Object.assign(category, dto);
    return this.categoryRepository.save(category);
  }

  async remove(id: string): Promise<boolean> {
    const category = await this.categoryRepository.findByIdWithCourses(id);
    if (!category) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '分类不存在');
    }
    if (category.courses && category.courses.length > 0) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '该分类下存在课程，无法删除');
    }
    const result = await this.categoryRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
