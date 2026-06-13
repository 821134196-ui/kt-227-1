import { Repository, DataSource } from 'typeorm';
import { PaymentRecord, PaymentStatus } from '../entities/PaymentRecord';

export class PaymentRecordRepository extends Repository<PaymentRecord> {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    super(PaymentRecord, dataSource.createEntityManager());
    this.dataSource = dataSource;
  }

  async findByPaymentNo(paymentNo: string): Promise<PaymentRecord | null> {
    return this.findOne({
      where: { paymentNo },
      relations: ['order'],
    });
  }

  async findByOrderId(orderId: string): Promise<PaymentRecord[]> {
    return this.find({
      where: { orderId },
      order: { createdAt: 'DESC' },
    });
  }

  async updateStatus(id: string, status: PaymentStatus, paidAt?: Date, callbackData?: Record<string, unknown>): Promise<boolean> {
    const updateData: any = { status };
    if (paidAt) {
      updateData.paidAt = paidAt;
    }
    if (callbackData) {
      updateData.callbackData = callbackData;
    }
    const result = await this.update(id, updateData);
    return result.affected ? result.affected > 0 : false;
  }
}
