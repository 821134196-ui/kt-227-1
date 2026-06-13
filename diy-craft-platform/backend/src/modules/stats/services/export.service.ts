import { DataSource } from 'typeorm';
import { CourseStatsService } from './course-stats.service';
import { MaterialStatsService } from './material-stats.service';
import { RevenueStatsService } from './revenue-stats.service';
import { UserStatsService } from './user-stats.service';

export type ExportType =
  | 'course-occupancy'
  | 'popular-courses'
  | 'category-courses'
  | 'repurchase'
  | 'material-sales'
  | 'low-stock'
  | 'revenue-trend'
  | 'instructor-revenue'
  | 'new-users'
  | 'user-roles'
  | 'user-activity';

export class ExportService {
  private dataSource: DataSource;
  private courseStatsService: CourseStatsService;
  private materialStatsService: MaterialStatsService;
  private revenueStatsService: RevenueStatsService;
  private userStatsService: UserStatsService;

  constructor(dataSource: DataSource) {
    this.dataSource = dataSource;
    this.courseStatsService = new CourseStatsService(dataSource);
    this.materialStatsService = new MaterialStatsService(dataSource);
    this.revenueStatsService = new RevenueStatsService(dataSource);
    this.userStatsService = new UserStatsService(dataSource);
  }

  private toCsv(headers: string[], rows: (string | number)[][]): string {
    const escape = (value: string | number): string => {
      const str = String(value ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvRows = [headers.map(escape).join(',')];
    rows.forEach((row) => {
      csvRows.push(row.map(escape).join(','));
    });
    return '\uFEFF' + csvRows.join('\n');
  }

  async exportData(
    type: ExportType,
    instructorId?: string
  ): Promise<{ filename: string; content: string }> {
    switch (type) {
      case 'course-occupancy':
        return this.exportCourseOccupancy(instructorId);
      case 'popular-courses':
        return this.exportPopularCourses(instructorId);
      case 'category-courses':
        return this.exportCategoryCourses();
      case 'repurchase':
        return this.exportRepurchase(instructorId);
      case 'material-sales':
        return this.exportMaterialSales();
      case 'low-stock':
        return this.exportLowStock();
      case 'revenue-trend':
        return this.exportRevenueTrend(instructorId);
      case 'instructor-revenue':
        return this.exportInstructorRevenue(instructorId);
      case 'new-users':
        return this.exportNewUsers();
      case 'user-roles':
        return this.exportUserRoles();
      case 'user-activity':
        return this.exportUserActivity();
      default:
        throw new Error(`未知的导出类型: ${type}`);
    }
  }

  private async exportCourseOccupancy(instructorId?: string) {
    const data = await this.courseStatsService.getCourseOccupancyRate(instructorId);
    const headers = ['课程ID', '课程名称', '排期ID', '已报名人数', '最大容量', '满员率(%)'];
    const rows = data.map((d) => [
      d.courseId,
      d.courseTitle,
      d.scheduleId || '',
      d.enrolledCount,
      d.maxCapacity,
      d.occupancyRate,
    ]);
    return {
      filename: `课程满员率_${new Date().toISOString().slice(0, 10)}.csv`,
      content: this.toCsv(headers, rows),
    };
  }

  private async exportPopularCourses(instructorId?: string) {
    const data = await this.courseStatsService.getPopularCourses(100, instructorId);
    const headers = ['排名', '课程ID', '课程名称', '报名人数', '总收入'];
    const rows = data.map((d, idx) => [
      idx + 1,
      d.courseId,
      d.courseTitle,
      d.enrollmentCount,
      d.totalRevenue,
    ]);
    return {
      filename: `热门课程排行_${new Date().toISOString().slice(0, 10)}.csv`,
      content: this.toCsv(headers, rows),
    };
  }

  private async exportCategoryCourses() {
    const data = await this.courseStatsService.getCategoryCourseCounts();
    const headers = ['分类ID', '分类名称', '课程数量'];
    const rows = data.map((d) => [d.categoryId, d.categoryName, d.courseCount]);
    return {
      filename: `各分类课程数_${new Date().toISOString().slice(0, 10)}.csv`,
      content: this.toCsv(headers, rows),
    };
  }

  private async exportRepurchase(instructorId?: string) {
    const data = await this.courseStatsService.getRepurchaseData(instructorId);
    const headers = [
      '统计维度',
      'ID',
      '名称',
      '总购买用户数',
      '复购用户数',
      '复购率(%)',
    ];
    const rows: (string | number)[][] = [
      ['整体', '', '平台', data.totalUsers, data.repurchaseUsers, data.repurchaseRate],
    ];
    data.byCourse.forEach((c) => {
      rows.push([
        '课程',
        c.courseId,
        c.courseTitle,
        c.totalBuyers,
        c.repeatBuyers,
        c.repeatRate,
      ]);
    });
    data.byCategory.forEach((c) => {
      rows.push([
        '分类',
        c.categoryId,
        c.categoryName,
        c.totalBuyers,
        c.repeatBuyers,
        c.repeatRate,
      ]);
    });
    return {
      filename: `复购统计_${new Date().toISOString().slice(0, 10)}.csv`,
      content: this.toCsv(headers, rows),
    };
  }

  private async exportMaterialSales() {
    const data = await this.materialStatsService.getMaterialSalesRank(100);
    const headers = ['排名', '材料包ID', '材料包名称', '销售数量', '销售收入'];
    const rows = data.map((d, idx) => [
      idx + 1,
      d.materialPackageId,
      d.materialName,
      d.totalQuantity,
      d.totalRevenue,
    ]);
    return {
      filename: `材料包销量排行_${new Date().toISOString().slice(0, 10)}.csv`,
      content: this.toCsv(headers, rows),
    };
  }

  private async exportLowStock() {
    const data = await this.materialStatsService.getLowStockMaterials();
    const headers = ['材料包ID', '材料包名称', '库存量', '预警阈值', 'SKU详情'];
    const rows = data.map((d) => [
      d.materialPackageId,
      d.materialName,
      d.stock,
      d.stockWarning,
      d.skus.map((s) => `${s.skuName}:${s.stock}`).join('; '),
    ]);
    return {
      filename: `库存预警材料包_${new Date().toISOString().slice(0, 10)}.csv`,
      content: this.toCsv(headers, rows),
    };
  }

  private async exportRevenueTrend(instructorId?: string) {
    const data = await this.revenueStatsService.getRevenueTrend('month', undefined, undefined, instructorId);
    const headers = ['日期', '总收入', '课程收入', '材料包收入', '订单数'];
    const rows = data.map((d) => [
      d.date,
      d.totalRevenue,
      d.courseRevenue,
      d.materialRevenue,
      d.orderCount,
    ]);
    return {
      filename: `收入趋势_${new Date().toISOString().slice(0, 10)}.csv`,
      content: this.toCsv(headers, rows),
    };
  }

  private async exportInstructorRevenue(instructorId?: string) {
    const data = await this.revenueStatsService.getInstructorRevenue(instructorId);
    const headers = [
      '讲师ID',
      '讲师姓名',
      '课程收入',
      '材料包收入',
      '总收入',
      '学生数',
      '课程数',
    ];
    const rows = data.map((d) => [
      d.instructorId,
      d.instructorName,
      d.courseRevenue,
      d.materialRevenue,
      d.totalRevenue,
      d.studentCount,
      d.courseCount,
    ]);
    return {
      filename: `各讲师收入统计_${new Date().toISOString().slice(0, 10)}.csv`,
      content: this.toCsv(headers, rows),
    };
  }

  private async exportNewUsers() {
    const data = await this.userStatsService.getNewUserTrend('day');
    const headers = ['日期', '新增用户数'];
    const rows = data.map((d) => [d.date, d.count]);
    return {
      filename: `新增用户趋势_${new Date().toISOString().slice(0, 10)}.csv`,
      content: this.toCsv(headers, rows),
    };
  }

  private async exportUserRoles() {
    const data = await this.userStatsService.getUserRoleDistribution();
    const headers = ['用户角色', '用户数', '占比(%)'];
    const rows = data.map((d) => [d.role, d.count, d.percentage]);
    return {
      filename: `用户角色分布_${new Date().toISOString().slice(0, 10)}.csv`,
      content: this.toCsv(headers, rows),
    };
  }

  private async exportUserActivity() {
    const data = await this.userStatsService.getUserActivityStats();
    const headers = ['指标', '数值'];
    const rows: (string | number)[][] = [
      ['总用户数', data.totalUsers],
      ['活跃用户数', data.activeUsers],
      ['活跃率(%)', data.activeRate],
      ['报名用户数', data.enrolledUsers],
      ['购买用户数', data.purchasedUsers],
      ['发布作品用户数', data.artworkUsers],
      ['评论用户数', data.commentUsers],
    ];
    return {
      filename: `用户活跃度统计_${new Date().toISOString().slice(0, 10)}.csv`,
      content: this.toCsv(headers, rows),
    };
  }
}
