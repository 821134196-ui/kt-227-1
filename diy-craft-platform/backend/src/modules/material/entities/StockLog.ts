import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { MaterialPackage } from './MaterialPackage';
import { MaterialSKU } from './MaterialSKU';

export enum StockChangeType {
  IN = 'IN',
  OUT = 'OUT',
  ADJUST = 'ADJUST',
  RETURN = 'RETURN',
  LOST = 'LOST',
}

export enum StockTargetType {
  PACKAGE = 'PACKAGE',
  SKU = 'SKU',
}

@Entity('stock_logs')
@Index('idx_stock_logs_material_package_id', ['materialPackageId'])
@Index('idx_stock_logs_material_sku_id', ['materialSkuId'])
@Index('idx_stock_logs_change_type', ['changeType'])
@Index('idx_stock_logs_created_at', ['createdAt'])
export class StockLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'target_type',
    type: 'enum',
    enum: StockTargetType,
  })
  targetType: string;

  @Column({ name: 'material_package_id', type: 'uuid', nullable: true })
  materialPackageId?: string;

  @Column({ name: 'material_sku_id', type: 'uuid', nullable: true })
  materialSkuId?: string;

  @Column({
    name: 'change_type',
    type: 'enum',
    enum: StockChangeType,
  })
  changeType: string;

  @Column({ name: 'change_quantity', type: 'int', default: 0 })
  changeQuantity: number;

  @Column({ name: 'before_stock', type: 'int', default: 0 })
  beforeStock: number;

  @Column({ name: 'after_stock', type: 'int', default: 0 })
  afterStock: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  operator?: string;

  @Column({ type: 'text', nullable: true })
  remark?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => MaterialPackage, (materialPackage) => materialPackage.stockLogs, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'material_package_id' })
  materialPackage?: MaterialPackage;

  @ManyToOne(() => MaterialSKU, (materialSku) => materialSku.stockLogs, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'material_sku_id' })
  materialSku?: MaterialSKU;
}
