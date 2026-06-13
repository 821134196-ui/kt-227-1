import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from '../../user/entities/User';
import { Course } from '../../course/entities/Course';
import { CourseSchedule } from '../../course/entities/CourseSchedule';
import { ArtworkComment } from './ArtworkComment';
import { ArtworkLike } from './ArtworkLike';

export enum ArtworkStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

@Entity('artworks')
@Index('idx_artworks_user_id', ['userId'])
@Index('idx_artworks_course_id', ['courseId'])
@Index('idx_artworks_status', ['status'])
@Index('idx_artworks_is_public', ['isPublic'])
@Index('idx_artworks_created_at', ['createdAt'])
export class Artwork {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'course_id', type: 'uuid' })
  courseId: string;

  @Column({ name: 'course_schedule_id', type: 'uuid' })
  courseScheduleId: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'simple-array', nullable: true })
  images?: string[];

  @Column({ name: 'is_public', type: 'boolean', default: true })
  isPublic: boolean;

  @Column({ name: 'likes_count', type: 'int', default: 0 })
  likesCount: number;

  @Column({ name: 'comments_count', type: 'int', default: 0 })
  commentsCount: number;

  @Column({
    type: 'enum',
    enum: ArtworkStatus,
    default: ArtworkStatus.PENDING,
  })
  status: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @ManyToOne(() => Course, (course) => course.artworks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course?: Course;

  @ManyToOne(() => CourseSchedule, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_schedule_id' })
  courseSchedule?: CourseSchedule;

  @OneToMany(() => ArtworkComment, (comment) => comment.artwork, {
    cascade: true,
  })
  comments: ArtworkComment[];

  @OneToMany(() => ArtworkLike, (like) => like.artwork, {
    cascade: true,
  })
  likes: ArtworkLike[];
}
