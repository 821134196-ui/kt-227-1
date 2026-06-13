import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Order } from './Order';
import { OrderItem } from './OrderItem';
import { CourseSchedule } from '../../course/entities/CourseSchedule';
import { User } from '../../user/entities/User';

export enum EnrollmentStatus {
  ENROLLED = 'ENROLLED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
  REFUNDED = 'REFUNDED',
}

@Entity('enrollments')
@Index('idx_enrollments_order_id', ['orderId'])
@Index('idx_enrollments_order_item_id', ['orderItemId'])
@Index('idx_enrollments_user_id', ['userId'])
@Index('idx_enrollments_course_schedule_id', ['courseScheduleId'])
@Index('idx_enrollments_status', ['status'])
export class Enrollment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'order_id', type: 'uuid' })
  orderId: string;

  @Column({ name: 'order_item_id', type: 'uuid' })
  orderItemId: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'course_schedule_id', type: 'uuid' })
  courseScheduleId: string;

  @Column({
    type: 'enum',
    enum: EnrollmentStatus,
    default: EnrollmentStatus.ENROLLED,
  })
  status: string;

  @Column({ name: 'enrolled_at', type: 'timestamp', nullable: true })
  enrolledAt?: Date;

  @Column({ name: 'cancelled_at', type: 'timestamp', nullable: true })
  cancelledAt?: Date;

  @Column({ name: 'refund_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  refundAmount: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Order, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @ManyToOne(() => OrderItem, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_item_id' })
  orderItem: OrderItem;

  @ManyToOne(() => CourseSchedule, (schedule) => schedule.enrollments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'course_schedule_id' })
  schedule: CourseSchedule;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
