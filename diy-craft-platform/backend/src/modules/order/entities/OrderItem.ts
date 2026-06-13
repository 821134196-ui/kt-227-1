import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Order } from './Order';
import { CourseSchedule } from '../../course/entities/CourseSchedule';
import { MaterialPackage } from '../../material/entities/MaterialPackage';
import { MaterialSKU } from '../../material/entities/MaterialSKU';

export enum OrderItemType {
  COURSE_SCHEDULE = 'COURSE_SCHEDULE',
  MATERIAL_PACKAGE = 'MATERIAL_PACKAGE',
  MATERIAL_SKU = 'MATERIAL_SKU',
}

@Entity('order_items')
@Index('idx_order_items_order_id', ['orderId'])
@Index('idx_order_items_item_type', ['itemType'])
@Index('idx_order_items_item_id', ['itemId'])
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'order_id', type: 'uuid' })
  orderId: string;

  @Column({
    name: 'item_type',
    type: 'enum',
    enum: OrderItemType,
  })
  itemType: string;

  @Column({ name: 'item_id', type: 'uuid' })
  itemId: string;

  @Column({ name: 'item_name', type: 'varchar', length: 255 })
  itemName: string;

  @Column({ name: 'unit_price', type: 'decimal', precision: 10, scale: 2, default: 0 })
  unitPrice: number;

  @Column({ type: 'int', default: 0 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  subtotal: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Order, (order) => order.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @ManyToOne(() => CourseSchedule, (courseSchedule) => courseSchedule.orderItems, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'item_id', referencedColumnName: 'id' })
  courseSchedule?: CourseSchedule;

  @ManyToOne(() => MaterialPackage, (materialPackage) => materialPackage.orderItems, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'item_id', referencedColumnName: 'id' })
  materialPackage?: MaterialPackage;

  @ManyToOne(() => MaterialSKU, (materialSku) => materialSku.orderItems, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'item_id', referencedColumnName: 'id' })
  materialSku?: MaterialSKU;
}
