import { stockEvents } from '../services/stock.service';
import { materialPackageEvents } from '../services/material-package.service';
import { materialSkuEvents } from '../services/material-sku.service';

export class StockSubscriber {
  constructor() {
    this.registerEventListeners();
  }

  private registerEventListeners() {
    stockEvents.on('stock:changed', (data) => {
      this.onStockChanged(data);
    });

    stockEvents.on('stock:warning', (data) => {
      this.onStockWarning(data);
    });

    materialPackageEvents.on('materialPackage:created', (data) => {
      this.onMaterialPackageCreated(data);
    });

    materialPackageEvents.on('materialPackage:updated', (data) => {
      this.onMaterialPackageUpdated(data);
    });

    materialPackageEvents.on('materialPackage:stockUpdated', (data) => {
      this.onMaterialPackageStockUpdated(data);
    });

    materialSkuEvents.on('sku:created', (data) => {
      this.onSkuCreated(data);
    });

    materialSkuEvents.on('sku:updated', (data) => {
      this.onSkuUpdated(data);
    });
  }

  private onStockChanged(data: any) {
    console.log(`[Stock Changed] targetType=${data.targetType}, changeType=${data.changeType}, quantity=${data.changeQuantity}, before=${data.beforeStock}, after=${data.afterStock}`);
  }

  private onStockWarning(data: any) {
    console.warn(`[Stock Warning] materialPackageId=${data.materialPackageId}, name=${data.name}, currentStock=${data.currentStock}, warningThreshold=${data.warningThreshold}`);
  }

  private onMaterialPackageCreated(data: any) {
    console.log(`[Material Package Created] id=${data.id}, name=${data.name}`);
  }

  private onMaterialPackageUpdated(data: any) {
    console.log(`[Material Package Updated] id=${data.id}, name=${data.name}`);
  }

  private onMaterialPackageStockUpdated(data: any) {
    console.log(`[Material Package Stock Updated] id=${data.id}, stock=${data.stock}`);
  }

  private onSkuCreated(data: any) {
    console.log(`[SKU Created] id=${data.id}, skuCode=${data.skuCode}`);
  }

  private onSkuUpdated(data: any) {
    console.log(`[SKU Updated] id=${data.id}, skuCode=${data.skuCode}`);
  }
}

export const stockSubscriber = new StockSubscriber();
