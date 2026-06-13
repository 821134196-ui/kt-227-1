import { Repository, DataSource } from 'typeorm';
import { OrderItem } from '../entities/OrderItem';

export class OrderItemRepository extends Repository<OrderItem> {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    super(OrderItem, dataSource.createEntityManager());
    this.dataSource = dataSource;
  }

  async findByOrderId(orderId: string): Promise<OrderItem[]> {
    return this.find({
      where: { orderId },
      relations: ['courseSchedule', 'materialPackage', 'materialSku'],
    });
  }

  async findById(id: string): Promise<OrderItem | null> {
    return this.findOne({
      where: { id },
      relations: ['courseSchedule', 'materialPackage', 'materialSku'],
    });
  }

  async findByScheduleId(scheduleId: string): Promise<OrderItem[]> {
    return this.find({
      where: { itemId: scheduleId },
    });
  }
}
