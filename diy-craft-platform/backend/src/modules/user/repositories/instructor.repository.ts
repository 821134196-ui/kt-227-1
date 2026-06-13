import { Repository, DataSource } from 'typeorm';
import { Instructor } from '../entities/Instructor';

export interface CreateInstructorDto {
  userId: string;
  name: string;
  title?: string;
  bio?: string;
  specialties?: string[];
  avatar?: string;
}

export interface UpdateInstructorDto {
  name?: string;
  title?: string;
  bio?: string | null;
  specialties?: string[];
  avatar?: string;
  teachingExperience?: number;
}

export class InstructorRepository extends Repository<Instructor> {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    super(Instructor, dataSource.createEntityManager());
    this.dataSource = dataSource;
  }

  async findByUserId(userId: string): Promise<Instructor | null> {
    return this.findOne({ where: { userId } });
  }

  async findByIdWithUser(id: string): Promise<Instructor | null> {
    return this.findOne({
      where: { id },
      relations: ['user', 'reviews'],
    });
  }

  async findByUserIdWithUser(userId: string): Promise<Instructor | null> {
    return this.findOne({
      where: { userId },
      relations: ['user', 'reviews'],
    });
  }

  async findAll(page = 1, pageSize = 10): Promise<{ instructors: Instructor[]; total: number }> {
    const [instructors, total] = await this.findAndCount({
      skip: (page - 1) * pageSize,
      take: pageSize,
      relations: ['user'],
      order: { rating: 'DESC' },
    });
    return { instructors, total };
  }

  async createInstructor(dto: CreateInstructorDto): Promise<Instructor> {
    const instructor = new Instructor();
    instructor.userId = dto.userId;
    instructor.name = dto.name;
    instructor.title = dto.title ?? undefined;
    instructor.bio = dto.bio ?? undefined;
    instructor.specialties = dto.specialties || [];
    instructor.avatar = dto.avatar;
    instructor.teachingExperience = 0;
    instructor.rating = 0;
    instructor.reviewCount = 0;
    return this.save(instructor);
  }

  async updateInstructor(id: string, dto: UpdateInstructorDto): Promise<Instructor | null> {
    const instructor = await this.findOne({ where: { id } });
    if (!instructor) {
      return null;
    }
    if (dto.name !== undefined) {
      instructor.name = dto.name;
    }
    if (dto.title !== undefined) {
      instructor.title = dto.title ?? undefined;
    }
    if (dto.bio !== undefined) {
      instructor.bio = dto.bio ?? undefined;
    }
    if (dto.specialties !== undefined) {
      instructor.specialties = dto.specialties;
    }
    if (dto.avatar !== undefined) {
      instructor.avatar = dto.avatar;
    }
    if (dto.teachingExperience !== undefined) {
      instructor.teachingExperience = dto.teachingExperience;
    }
    return this.save(instructor);
  }

  async updateRating(id: string, rating: number, reviewCount: number): Promise<boolean> {
    const result = await this.update(id, { rating, reviewCount });
    return result.affected ? result.affected > 0 : false;
  }

  async deleteInstructor(id: string): Promise<boolean> {
    const result = await this.delete(id);
    return result.affected ? result.affected > 0 : false;
  }

  async existsByUserId(userId: string): Promise<boolean> {
    const count = await this.count({ where: { userId } });
    return count > 0;
  }
}
