import { DataSource } from 'typeorm';
import { ClassroomRepository } from '../repositories/classroom.repository';
import { Classroom, ClassroomStatus } from '../entities/Classroom';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';

export interface CreateClassroomDto {
  name: string;
  location?: string;
  capacity: number;
  equipment?: string[];
  status?: string;
}

export interface UpdateClassroomDto {
  name?: string;
  location?: string;
  capacity?: number;
  equipment?: string[];
  status?: string;
}

export class ClassroomService {
  private classroomRepository: ClassroomRepository;

  constructor(dataSource: DataSource) {
    this.classroomRepository = new ClassroomRepository(dataSource);
  }

  async findAll() {
    return this.classroomRepository.findWithSchedules();
  }

  async findActive() {
    return this.classroomRepository.findAllActive();
  }

  async findOne(id: string) {
    const classroom = await this.classroomRepository.findByIdWithSchedules(id);
    if (!classroom) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '教室不存在');
    }
    return classroom;
  }

  async create(dto: CreateClassroomDto): Promise<Classroom> {
    const exists = await this.classroomRepository.existsByName(dto.name);
    if (exists) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '教室名称已存在');
    }
    const classroom = this.classroomRepository.create({
      ...dto,
      status: dto.status || ClassroomStatus.AVAILABLE,
    });
    return this.classroomRepository.save(classroom);
  }

  async update(id: string, dto: UpdateClassroomDto): Promise<Classroom> {
    const classroom = await this.classroomRepository.findOne({ where: { id } });
    if (!classroom) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '教室不存在');
    }
    if (dto.name && dto.name !== classroom.name) {
      const exists = await this.classroomRepository.existsByName(dto.name, id);
      if (exists) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '教室名称已存在');
      }
    }
    Object.assign(classroom, dto);
    return this.classroomRepository.save(classroom);
  }

  async remove(id: string): Promise<boolean> {
    const classroom = await this.classroomRepository.findByIdWithSchedules(id);
    if (!classroom) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '教室不存在');
    }
    if (classroom.schedules && classroom.schedules.length > 0) {
      const hasActiveSchedules = classroom.schedules.some(
        (schedule) =>
          schedule.status !== 'CANCELLED' && schedule.status !== 'COMPLETED'
      );
      if (hasActiveSchedules) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '该教室存在进行中的排期，无法删除');
      }
    }
    const result = await this.classroomRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async setStatus(id: string, status: string): Promise<Classroom> {
    const classroom = await this.classroomRepository.findOne({ where: { id } });
    if (!classroom) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '教室不存在');
    }
    const validStatuses = [ClassroomStatus.AVAILABLE, ClassroomStatus.OCCUPIED, ClassroomStatus.MAINTENANCE];
    if (!validStatuses.includes(status as ClassroomStatus)) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '无效的教室状态');
    }
    classroom.status = status;
    return this.classroomRepository.save(classroom);
  }

  async findByCapacity(minCapacity: number) {
    return this.classroomRepository.findByCapacity(minCapacity);
  }
}
