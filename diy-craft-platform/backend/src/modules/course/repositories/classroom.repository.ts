import { Repository, DataSource, Not, MoreThanOrEqual } from 'typeorm';
import { Classroom, ClassroomStatus } from '../entities/Classroom';

export class ClassroomRepository extends Repository<Classroom> {
  constructor(dataSource: DataSource) {
    super(Classroom, dataSource.createEntityManager());
  }

  async findAllActive() {
    return this.find({
      where: { status: ClassroomStatus.AVAILABLE },
      order: { name: 'ASC' },
    });
  }

  async findWithSchedules() {
    return this.find({
      relations: ['schedules'],
      order: { name: 'ASC' },
    });
  }

  async findByIdWithSchedules(id: string) {
    return this.findOne({
      where: { id },
      relations: ['schedules', 'schedules.course'],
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

  async findByCapacity(minCapacity: number) {
    return this.find({
      where: {
        capacity: MoreThanOrEqual(minCapacity),
        status: ClassroomStatus.AVAILABLE,
      },
      order: { capacity: 'ASC' },
    });
  }
}
