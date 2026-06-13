import { DataSource } from 'typeorm';
import { User } from '../entities/User';
import { Instructor } from '../entities/Instructor';
import { UserRepository } from '../repositories/user.repository';
import {
  InstructorRepository,
  CreateInstructorDto,
  UpdateInstructorDto,
} from '../repositories/instructor.repository';
import { UpdateProfileDto } from '../dto/update-profile.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';

export interface PaginatedUsers {
  users: Omit<User, 'password'>[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PaginatedInstructors {
  instructors: Instructor[];
  total: number;
}

export class UserService {
  private userRepository: UserRepository;
  private instructorRepository: InstructorRepository;

  constructor(dataSource: DataSource) {
    this.userRepository = new UserRepository(dataSource);
    this.instructorRepository = new InstructorRepository(dataSource);
  }

  async findAll(page = 1, pageSize = 10): Promise<PaginatedUsers> {
    const { users, total } = await this.userRepository.findAll(page, pageSize);
    const usersWithoutPassword = users.map(({ password, ...user }) => user);
    return {
      users: usersWithoutPassword,
      total,
      page,
      pageSize,
    };
  }

  async findById(userId: string): Promise<Omit<User, 'password'> | null> {
    const user = await this.userRepository.findByIdWithProfile(userId);
    if (!user) {
      return null;
    }
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<Omit<User, 'password'> | null> {
    const user = await this.userRepository.updateProfile(userId, dto);
    if (!user) {
      return null;
    }
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async updateStatus(userId: string, status: string): Promise<boolean> {
    return this.userRepository.updateStatus(userId, status);
  }

  async delete(userId: string): Promise<boolean> {
    return this.userRepository.deleteUser(userId);
  }

  async createInstructor(dto: CreateInstructorDto): Promise<Instructor> {
    const userExists = await this.userRepository.findOne({ where: { id: dto.userId } });
    if (!userExists) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '用户不存在');
    }
    const instructorExists = await this.instructorRepository.existsByUserId(dto.userId);
    if (instructorExists) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '该用户已经是讲师');
    }
    return this.instructorRepository.createInstructor(dto);
  }

  async updateInstructor(id: string, dto: UpdateInstructorDto): Promise<Instructor | null> {
    return this.instructorRepository.updateInstructor(id, dto);
  }

  async findAllInstructors(page = 1, pageSize = 10): Promise<PaginatedInstructors> {
    return this.instructorRepository.findAll(page, pageSize);
  }

  async findInstructorById(id: string): Promise<Instructor | null> {
    return this.instructorRepository.findByIdWithUser(id);
  }

  async findInstructorByUserId(userId: string): Promise<Instructor | null> {
    return this.instructorRepository.findByUserIdWithUser(userId);
  }

  async deleteInstructor(id: string): Promise<boolean> {
    return this.instructorRepository.deleteInstructor(id);
  }
}
