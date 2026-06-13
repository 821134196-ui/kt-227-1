import { Repository, DataSource } from 'typeorm';
import { Enrollment, EnrollmentStatus } from '../entities/Enrollment';

export class EnrollmentRepository extends Repository<Enrollment> {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    super(Enrollment, dataSource.createEntityManager());
    this.dataSource = dataSource;
  }

  async findByUserId(userId: string, page = 1, pageSize = 10): Promise<{ enrollments: Enrollment[]; total: number }> {
    const [enrollments, total] = await this.findAndCount({
      where: { userId },
      skip: (page - 1) * pageSize,
      take: pageSize,
      relations: ['schedule', 'schedule.course', 'schedule.instructor', 'orderItem'],
      order: { createdAt: 'DESC' },
    });
    return { enrollments, total };
  }

  async findByIdWithRelations(id: string): Promise<Enrollment | null> {
    return this.findOne({
      where: { id },
      relations: ['schedule', 'schedule.course', 'schedule.instructor', 'orderItem', 'order'],
    });
  }

  async findByScheduleId(scheduleId: string): Promise<Enrollment[]> {
    return this.find({
      where: { courseScheduleId: scheduleId, status: EnrollmentStatus.ENROLLED },
      relations: ['user'],
    });
  }

  async findByOrderItemId(orderItemId: string): Promise<Enrollment | null> {
    return this.findOne({
      where: { orderItemId },
      relations: ['schedule', 'orderItem'],
    });
  }

  async updateStatus(id: string, status: EnrollmentStatus, cancelledAt?: Date, refundAmount?: number): Promise<boolean> {
    const updateData: any = { status };
    if (cancelledAt) {
      updateData.cancelledAt = cancelledAt;
    }
    if (refundAmount !== undefined) {
      updateData.refundAmount = refundAmount;
    }
    const result = await this.update(id, updateData);
    return result.affected ? result.affected > 0 : false;
  }

  async existsByUserIdAndScheduleId(userId: string, scheduleId: string): Promise<boolean> {
    const count = await this.count({
      where: {
        userId,
        courseScheduleId: scheduleId,
        status: EnrollmentStatus.ENROLLED,
      },
    });
    return count > 0;
  }
}
