import { Repository, DataSource, FindManyOptions, Between } from 'typeorm';
import { Order, OrderStatus } from '../entities/Order';
import { QueryOrderDto } from '../dto/query-order.dto';

export class OrderRepository extends Repository<Order> {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    super(Order, dataSource.createEntityManager());
    this.dataSource = dataSource;
  }

  async findByOrderNo(orderNo: string): Promise<Order | null> {
    return this.findOne({
      where: { orderNo },
      relations: ['items'],
    });
  }

  async findByIdWithItems(id: string): Promise<Order | null> {
    return this.findOne({
      where: { id },
      relations: ['items', 'items.courseSchedule', 'items.materialPackage', 'items.materialSku'],
    });
  }

  async findByUserId(
    userId: string,
    page = 1,
    pageSize = 10,
    query?: QueryOrderDto
  ): Promise<{ orders: Order[]; total: number }> {
    const where: FindManyOptions<Order>['where'] = { userId };

    if (query?.status) {
      where.status = query.status;
    }
    if (query?.orderNo) {
      where.orderNo = query.orderNo;
    }
    if (query?.startDate && query?.endDate) {
      where.createdAt = Between(new Date(query.startDate), new Date(query.endDate));
    }

    const [orders, total] = await this.findAndCount({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      relations: ['items', 'items.courseSchedule', 'items.materialPackage', 'items.materialSku'],
      order: { createdAt: 'DESC' },
    });

    return { orders, total };
  }

  async updateStatus(id: string, status: OrderStatus): Promise<boolean> {
    const result = await this.update(id, { status });
    return result.affected ? result.affected > 0 : false;
  }

  async markAsPaid(id: string, paidAt: Date, paymentMethod: string): Promise<boolean> {
    const result = await this.update(id, {
      status: OrderStatus.PAID,
      paidAt,
      paymentMethod,
    });
    return result.affected ? result.affected > 0 : false;
  }

  async findAll(
    page = 1,
    pageSize = 10,
    query?: QueryOrderDto
  ): Promise<{ orders: Order[]; total: number }> {
    const where: FindManyOptions<Order>['where'] = {};

    if (query?.status) {
      where.status = query.status;
    }
    if (query?.orderNo) {
      where.orderNo = query.orderNo;
    }
    if (query?.startDate && query?.endDate) {
      where.createdAt = Between(new Date(query.startDate), new Date(query.endDate));
    }

    const [orders, total] = await this.findAndCount({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      relations: ['items', 'items.courseSchedule', 'items.materialPackage', 'items.materialSku', 'user'],
      order: { createdAt: 'DESC' },
    });

    return { orders, total };
  }
}
