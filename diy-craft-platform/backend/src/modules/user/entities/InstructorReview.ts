import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Instructor } from './Instructor';
import { User } from './User';

@Entity('instructor_reviews')
@Index('idx_instructor_reviews_instructor_id', ['instructorId'])
@Index('idx_instructor_reviews_user_id', ['userId'])
@Index('idx_instructor_reviews_rating', ['rating'])
@Index('idx_instructor_reviews_created_at', ['createdAt'])
export class InstructorReview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'instructor_id', type: 'uuid' })
  instructorId: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  rating: number;

  @Column({ type: 'text', nullable: true })
  comment?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Instructor, (instructor) => instructor.reviews, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'instructor_id' })
  instructor: Instructor;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
