import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { authMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { UserRole } from '../../user/entities/User';
import { DashboardController } from '../controllers/dashboard.controller';
import { CourseStatsController } from '../controllers/course-stats.controller';
import { MaterialStatsController } from '../controllers/material-stats.controller';
import { RevenueStatsController } from '../controllers/revenue-stats.controller';
import { UserStatsController } from '../controllers/user-stats.controller';
import { ExportController } from '../controllers/export.controller';

const router = Router();

const dashboardController = new DashboardController(AppDataSource);
const courseStatsController = new CourseStatsController(AppDataSource);
const materialStatsController = new MaterialStatsController(AppDataSource);
const revenueStatsController = new RevenueStatsController(AppDataSource);
const userStatsController = new UserStatsController(AppDataSource);
const exportController = new ExportController(AppDataSource);

router.use(authMiddleware);
router.use(rolesMiddleware(UserRole.ADMIN, UserRole.LECTURER));

router.get('/dashboard/overview', dashboardController.getOverview);

router.get('/courses/occupancy-rate', courseStatsController.getOccupancyRate);
router.get('/courses/popular', courseStatsController.getPopularCourses);
router.get('/courses/category-counts', courseStatsController.getCategoryCourseCounts);
router.get('/courses/repurchase', courseStatsController.getRepurchaseData);

router.get('/materials/sales-rank', materialStatsController.getMaterialSalesRank);
router.get('/materials/course-sales', materialStatsController.getCourseMaterialSales);
router.get('/materials/low-stock', materialStatsController.getLowStockMaterials);

router.get('/revenue/trend', revenueStatsController.getRevenueTrend);
router.get('/revenue/distribution', revenueStatsController.getRevenueDistribution);
router.get('/revenue/instructors', revenueStatsController.getInstructorRevenue);

router.get('/users/new-trend', userStatsController.getNewUserTrend);
router.get('/users/role-distribution', userStatsController.getUserRoleDistribution);
router.get('/users/activity', userStatsController.getUserActivityStats);

router.get('/export', exportController.exportData);

export default router;
