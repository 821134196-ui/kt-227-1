import { Repository, DataSource, Not } from 'typeorm';
import { CourseCategory } from '../entities/CourseCategory';

export class CategoryRepository extends Repository<CourseCategory> {
  constructor(dataSource: DataSource) {
    super(CourseCategory, dataSource.createEntityManager());
  }

  async findAllWithCourses() {
    return this.find({
      relations: ['courses'],
      order: { sort: 'ASC', name: 'ASC' },
    });
  }

  async findTree() {
    const categories = await this.find({
      order: { sort: 'ASC', name: 'ASC' },
    });
    return categories.map((category) => ({
      ...category,
      children: [],
    }));
  }

  async findByIdWithCourses(id: string) {
    return this.findOne({
      where: { id },
      relations: ['courses', 'courses.instructor'],
    });
  }

  async existsByName(name: string, excludeId?: string) {
    const where: any = { name };
    if (excludeId) {
      where.id = Not(excludeId);
    }
    const count = await this.count({ where });
    return count > 0;
  }
}
