import cron from 'node-cron';
import { DataSource } from 'typeorm';
import { config } from '../../../config';
import { InventoryLinkageService } from '../services/inventory-linkage.service';

export interface StockSyncScheduleOptions {
  hourlySyncCron?: string;
  dailyWarningCron?: string;
  dailyCleanupCron?: string;
  reservationTimeoutMinutes?: number;
}

const DEFAULT_OPTIONS: Required<StockSyncScheduleOptions> = {
  hourlySyncCron: '0 * * * *',
  dailyWarningCron: '0 2 * * *',
  dailyCleanupCron: '0 3 * * *',
  reservationTimeoutMinutes: 30,
};

let isRunning = false;
let scheduledTasks: cron.ScheduledTask[] = [];

export function startSchedules(
  dataSource: DataSource,
  options?: StockSyncScheduleOptions
): void {
  if (isRunning) {
    console.log('[StockSyncSchedule] 定时任务已在运行中，跳过启动');
    return;
  }

  const mergedOptions: Required<StockSyncScheduleOptions> = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  const inventoryService = new InventoryLinkageService(dataSource);

  console.log('[StockSyncSchedule] 正在启动库存同步定时任务...');

  const hourlySyncTask = cron.schedule(mergedOptions.hourlySyncCron, async () => {
    console.log(`[StockSyncSchedule] [${new Date().toISOString()}] 开始执行每小时库存同步任务`);
    try {
      const result = await inventoryService.syncAllMaterialPackageStock();
      console.log(
        `[StockSyncSchedule] 库存同步完成：共检查 ${result.totalCount} 个材料包，更新 ${result.updatedCount} 个`
      );
    } catch (error) {
      console.error('[StockSyncSchedule] 每小时库存同步任务执行失败:', error);
    }
  });

  const dailyWarningTask = cron.schedule(mergedOptions.dailyWarningCron, async () => {
    console.log(`[StockSyncSchedule] [${new Date().toISOString()}] 开始执行每日库存预警检查任务`);
    try {
      const warnings = await inventoryService.checkStockWarnings();
      if (warnings.length > 0) {
        console.log(
          `[StockSyncSchedule] 库存预警报告：发现 ${warnings.length} 个低库存材料包`
        );
        warnings.forEach((warning) => {
          console.log(
            `  - [${warning.materialPackageId}] ${warning.name}: 当前库存 ${warning.currentStock}, 预警阈值 ${warning.warningThreshold}`
          );
          warning.skus.forEach((sku) => {
            console.log(
              `    * SKU [${sku.skuCode}] ${sku.name}: 库存 ${sku.currentStock}`
            );
          });
        });
      } else {
        console.log('[StockSyncSchedule] 库存预警检查完成：未发现低库存材料包');
      }
    } catch (error) {
      console.error('[StockSyncSchedule] 每日库存预警检查任务执行失败:', error);
    }
  });

  const dailyCleanupTask = cron.schedule(mergedOptions.dailyCleanupCron, async () => {
    console.log(
      `[StockSyncSchedule] [${new Date().toISOString()}] 开始执行每日过期预占清理任务（超时 ${mergedOptions.reservationTimeoutMinutes} 分钟）`
    );
    try {
      const result = await inventoryService.cleanExpiredReservations(
        mergedOptions.reservationTimeoutMinutes
      );
      console.log(
        `[StockSyncSchedule] 过期预占清理完成：共处理 ${result.processedCount} 个订单，成功 ${result.successCount} 个`
      );
      if (result.failedOrderIds.length > 0) {
        console.log(
          `[StockSyncSchedule] 以下订单清理失败: ${result.failedOrderIds.join(', ')}`
        );
      }
    } catch (error) {
      console.error('[StockSyncSchedule] 每日过期预占清理任务执行失败:', error);
    }
  });

  scheduledTasks = [hourlySyncTask, dailyWarningTask, dailyCleanupTask];
  isRunning = true;

  console.log('[StockSyncSchedule] 定时任务启动成功');
  console.log(`  - 每小时库存同步: ${mergedOptions.hourlySyncCron}`);
  console.log(`  - 每日库存预警检查: ${mergedOptions.dailyWarningCron}`);
  console.log(`  - 每日过期预占清理: ${mergedOptions.dailyCleanupCron}`);
}

export function stopSchedules(): void {
  if (!isRunning) {
    return;
  }

  console.log('[StockSyncSchedule] 正在停止库存同步定时任务...');

  scheduledTasks.forEach((task) => {
    task.stop();
  });

  scheduledTasks = [];
  isRunning = false;

  console.log('[StockSyncSchedule] 定时任务已停止');
}

export function areSchedulesRunning(): boolean {
  return isRunning;
}
