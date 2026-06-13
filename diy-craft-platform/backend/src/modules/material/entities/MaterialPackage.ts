import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Course } from '../../course/entities/Course';
import { MaterialSKU } from './MaterialSKU';
import { MaterialItem } from './MaterialItem';
import { StockLog } from './StockLog';
import { OrderItem } from '../../order/entities/OrderItem';

export enum MaterialPackageStatus {
  DRAFT = 'DRAFT',
  ON_SALE = 'ON_SALE',
  OFF_SALE = 'OFF_SALE',
  DELETED = 'DELETED',
}

@Entity('material_packages')
@Index('idx_material_packages_course_id', ['courseId'])
@Index('idx_material_packages_name', ['name'])
@Index('idx_material_packages_status', ['status'])
@Index('idx_material_packages_is_active', ['isActive'])
@Index('idx_material_packages_stock', ['stock'])
export class MaterialPackage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'course_id', type: 'uuid', nullable: true })
  courseId?: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'simple-array', nullable: true })
  images?: string[];

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({ name: 'original_price', type: 'decimal', precision: 10, scale: 2, default: 0 })
  originalPrice: number;

  @Column({ name: 'sale_price', type: 'decimal', precision: 10, scale: 2, default: 0 })
  salePrice: number;

  @Column({ name: 'cover_image', type: 'varchar', length: 500, nullable: true })
  coverImage?: string;

  @Column({ name: 'is_sold_separately', type: 'boolean', default: false })
  isSoldSeparately: boolean;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column({ name: 'stock_warning', type: 'int', default: 0 })
  stockWarning: number;

  @Column({
    type: 'enum',
    enum: MaterialPackageStatus,
    default: MaterialPackageStatus.DRAFT,
  })
  status: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Course, (course) => course.materialPackages, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'course_id' })
  course?: Course;

  @OneToMany(() => MaterialSKU, (sku) => sku.materialPackage, { cascade: true })
  skus: MaterialSKU[];

  @OneToMany(() => MaterialItem, (item) => item.materialPackage, { cascade: true })
  items: MaterialItem[];

  @OneToMany(() => StockLog, (stockLog) => stockLog.materialPackage)
  stockLogs: StockLog[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.materialPackage)
  orderItems: OrderItem[];
}
