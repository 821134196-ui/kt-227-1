import { Repository, DataSource } from 'typeorm';
import { RefundRecord, RefundStatus } from '../entities/RefundRecord';

export class RefundRecordRepository extends Repository<RefundRecord> {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    super(RefundRecord, dataSource.createEntityManager());
    this.dataSource = dataSource;
  }

  async findByRefundNo(refundNo: string): Promise<RefundRecord | null> {
    return this.findOne({
      where: { refundNo },
      relations: ['order', 'orderItem', 'enrollment'],
    });
  }

  async findByOrderId(orderId: string): Promise<RefundRecord[]> {
    return this.find({
      where: { orderId },
      relations: ['orderItem', 'enrollment'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByIdWithRelations(id: string): Promise<RefundRecord | null> {
    return this.findOne({
      where: { id },
      relations: ['order', 'orderItem', 'enrollment', 'enrollment.schedule'],
    });
  }

  async updateStatus(id: string, status: RefundStatus, approvedAt?: Date, completedAt?: Date): Promise<boolean> {
    const updateData: any = { status };
    if (approvedAt) {
      updateData.approvedAt = approvedAt;
    }
    if (completedAt) {
      updateData.completedAt = completedAt;
    }
    const result = await this.update(id, updateData);
    return result.affected ? result.affected > 0 : false;
  }

  async findByUserId(userId: string, page = 1, pageSize = 10): Promise<{ refunds: RefundRecord[]; total: number }> {
    const [refunds, total] = await this.findAndCount({
      where: { order: { userId } },
      skip: (page - 1) * pageSize,
      take: pageSize,
      relations: ['order', 'orderItem', 'enrollment', 'enrollment.schedule'],
      order: { createdAt: 'DESC' },
    });
    return { refunds, total };
  }
}
