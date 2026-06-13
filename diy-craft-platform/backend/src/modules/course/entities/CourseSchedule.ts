import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Course } from './Course';
import { Instructor } from '../../user/entities/Instructor';
import { Classroom } from './Classroom';
import { Enrollment } from '../../order/entities/Enrollment';
import { Artwork } from '../../community/entities/Artwork';
import { OrderItem } from '../../order/entities/OrderItem';

export enum ScheduleStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

@Entity('course_schedules')
@Index('idx_course_schedules_course_id', ['courseId'])
@Index('idx_course_schedules_instructor_id', ['instructorId'])
@Index('idx_course_schedules_classroom_id', ['classroomId'])
@Index('idx_course_schedules_start_time', ['startTime'])
@Index('idx_course_schedules_status', ['status'])
export class CourseSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'course_id', type: 'uuid' })
  courseId: string;

  @Column({ name: 'instructor_id', type: 'uuid' })
  instructorId: string;

  @Column({ name: 'classroom_id', type: 'uuid' })
  classroomId: string;

  @Column({ name: 'start_time', type: 'timestamp' })
  startTime: Date;

  @Column({ name: 'end_time', type: 'timestamp' })
  endTime: Date;

  @Column({ name: 'max_capacity', type: 'int', default: 0 })
  maxCapacity: number;

  @Column({ name: 'enrolled_count', type: 'int', default: 0 })
  enrolledCount: number;

  @Column({
    type: 'enum',
    enum: ScheduleStatus,
    default: ScheduleStatus.PENDING,
  })
  status: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Course, (course) => course.schedules, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @ManyToOne(() => Instructor, (instructor) => instructor.schedules, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'instructor_id' })
  instructor: Instructor;

  @ManyToOne(() => Classroom, (classroom) => classroom.schedules, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'classroom_id' })
  classroom: Classroom;

  @OneToMany(() => Enrollment, (enrollment) => enrollment.schedule)
  enrollments: Enrollment[];

  @OneToMany(() => Artwork, (artwork) => artwork.courseSchedule)
  artworks: Artwork[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.courseSchedule)
  orderItems: OrderItem[];
}
