import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, OneToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from './User';
import { InstructorReview } from './InstructorReview';
import { Course } from '../../course/entities/Course';
import { CourseSchedule } from '../../course/entities/CourseSchedule';

@Entity('instructors')
@Index('idx_instructors_user_id', ['userId'], { unique: true })
@Index('idx_instructors_name', ['name'])
@Index('idx_instructors_rating', ['rating'])
@Index('idx_instructors_review_count', ['reviewCount'])
export class Instructor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatar?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  title?: string;

  @Column({ type: 'text', nullable: true })
  bio?: string;

  @Column({ type: 'simple-array', nullable: true })
  specialties?: string[];

  @Column({ name: 'teaching_experience', type: 'int', default: 0 })
  teachingExperience: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  rating: number;

  @Column({ name: 'review_count', type: 'int', default: 0 })
  reviewCount: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @OneToOne(() => User, (user) => user.instructor, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => InstructorReview, (review) => review.instructor, {
    cascade: true,
  })
  reviews: InstructorReview[];

  @OneToMany(() => Course, (course) => course.instructor)
  courses: Course[];

  @OneToMany(() => CourseSchedule, (schedule) => schedule.instructor)
  schedules: CourseSchedule[];
}
