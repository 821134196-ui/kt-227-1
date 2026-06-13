import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, OneToMany } from 'typeorm';
import { CourseSchedule } from './CourseSchedule';

export enum ClassroomStatus {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
  MAINTENANCE = 'MAINTENANCE',
}

@Entity('classrooms')
@Index('idx_classrooms_name', ['name'])
@Index('idx_classrooms_status', ['status'])
@Index('idx_classrooms_capacity', ['capacity'])
export class Classroom {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  location?: string;

  @Column({ type: 'int', default: 0 })
  capacity: number;

  @Column({ type: 'simple-array', nullable: true })
  equipment?: string[];

  @Column({
    type: 'enum',
    enum: ClassroomStatus,
    default: ClassroomStatus.AVAILABLE,
  })
  status: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => CourseSchedule, (schedule) => schedule.classroom)
  schedules: CourseSchedule[];
}
