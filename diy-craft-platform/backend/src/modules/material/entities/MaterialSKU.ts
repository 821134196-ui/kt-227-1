import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { MaterialPackage } from './MaterialPackage';
import { MaterialItem } from './MaterialItem';
import { StockLog } from './StockLog';
import { OrderItem } from '../../order/entities/OrderItem';

export enum MaterialSKUStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  DELETED = 'DELETED',
}

@Entity('material_skus')
@Index('idx_material_skus_material_package_id', ['materialPackageId'])
@Index('idx_material_skus_material_item_id', ['materialItemId'])
@Index('idx_material_skus_status', ['status'])
export class MaterialSKU {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'sku_code', type: 'varchar', length: 100, unique: true })
  skuCode: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'json', nullable: true })
  attributes?: Record<string, unknown>;

  @Column({ name: 'is_default', type: 'boolean', default: false })
  isDefault: boolean;

  @Column({ name: 'material_package_id', type: 'uuid' })
  materialPackageId: string;

  @Column({ name: 'material_item_id', type: 'uuid', nullable: true })
  materialItemId?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  quantity: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  unit?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column({
    type: 'enum',
    enum: MaterialSKUStatus,
    default: MaterialSKUStatus.ACTIVE,
  })
  status: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => MaterialPackage, (materialPackage) => materialPackage.skus, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'material_package_id' })
  materialPackage: MaterialPackage;

  @ManyToOne(() => MaterialItem, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'material_item_id' })
  materialItem: MaterialItem;

  @OneToMany(() => StockLog, (stockLog) => stockLog.materialSku)
  stockLogs: StockLog[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.materialSku)
  orderItems: OrderItem[];
}
