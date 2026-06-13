import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('tags')
@Index('idx_tags_name', ['name'], { unique: true })
@Index('idx_tags_usage_count', ['usageCount'])
@Index('idx_tags_sort', ['sort'])
export class Tag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50 })
  name: string;

  @Column({ type: 'varchar', length: 7, nullable: true })
  color?: string;

  @Column({ type: 'int', default: 0 })
  sort: number;

  @Column({ name: 'usage_count', type: 'int', default: 0 })
  usageCount: number;
}
