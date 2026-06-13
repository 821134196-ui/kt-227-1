import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { CourseCategory } from './CourseCategory';
import { Instructor } from '../../user/entities/Instructor';
import { CourseSchedule } from './CourseSchedule';
import { MaterialPackage } from '../../material/entities/MaterialPackage';
import { Artwork } from '../../community/entities/Artwork';

export enum CourseDifficulty {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
}

export enum CourseStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

@Entity('courses')
@Index('idx_courses_title', ['title'])
@Index('idx_courses_difficulty', ['difficulty'])
@Index('idx_courses_status', ['status'])
@Index('idx_courses_category_id', ['categoryId'])
@Index('idx_courses_price', ['price'])
@Index('idx_courses_created_at', ['createdAt'])
export class Course {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  categoryId?: string;

  @Column({ name: 'instructor_id', type: 'uuid', nullable: true })
  instructorId?: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'cover_images', type: 'simple-array', nullable: true })
  coverImages?: string[];

  @Column({
    type: 'enum',
    enum: CourseDifficulty,
    default: CourseDifficulty.BEGINNER,
  })
  difficulty: string;

  @Column({ type: 'decimal', precision: 5, scale: 1, default: 0 })
  duration: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({ name: 'materials_included', type: 'simple-array', nullable: true })
  materialsIncluded?: string[];

  @Column({ name: 'tools_required', type: 'simple-array', nullable: true })
  toolsRequired?: string[];

  @Column({ type: 'simple-array', nullable: true })
  works?: string[];

  @Column({
    type: 'enum',
    enum: CourseStatus,
    default: CourseStatus.DRAFT,
  })
  status: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => CourseCategory, (category) => category.courses, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'category_id' })
  category?: CourseCategory;

  @ManyToOne(() => Instructor, (instructor) => instructor.courses, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'instructor_id' })
  instructor?: Instructor;

  @OneToMany(() => CourseSchedule, (schedule) => schedule.course, {
    cascade: true,
  })
  schedules: CourseSchedule[];

  @OneToMany(() => MaterialPackage, (materialPackage) => materialPackage.course)
  materialPackages: MaterialPackage[];

  @OneToMany(() => Artwork, (artwork) => artwork.course)
  artworks: Artwork[];
}
