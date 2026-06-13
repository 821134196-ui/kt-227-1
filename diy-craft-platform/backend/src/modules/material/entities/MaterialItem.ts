import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { MaterialPackage } from './MaterialPackage';

@Entity('material_items')
@Index('idx_material_items_name', ['name'])
export class MaterialItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'material_package_id', type: 'uuid', nullable: true })
  materialPackageId?: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  quantity: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  unit?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  specification?: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'text', nullable: true })
  remark?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => MaterialPackage, (materialPackage) => materialPackage.items, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'material_package_id' })
  materialPackage?: MaterialPackage;
}
