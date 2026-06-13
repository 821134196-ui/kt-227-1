import { DataSource } from 'typeorm';
import { User, UserRole } from '../../user/entities/User';
import { Enrollment, EnrollmentStatus } from '../../order/entities/Enrollment';
import { Order, OrderStatus } from '../../order/entities/Order';
import { Artwork } from '../../community/entities/Artwork';
import { ArtworkComment } from '../../community/entities/ArtworkComment';

export interface NewUserTrendPoint {
  date: string;
  count: number;
}

export interface UserRoleDistribution {
  role: string;
  count: number;
  percentage: number;
}

export interface UserActivityStats {
  totalUsers: number;
  activeUsers: number;
  activeRate: number;
  enrolledUsers: number;
  purchasedUsers: number;
  artworkUsers: number;
  commentUsers: number;
}

export class UserStatsService {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.dataSource = dataSource;
  }

  async getNewUserTrend(
    granularity: 'day' | 'week' | 'month' = 'day',
    startDate?: string,
    endDate?: string
  ): Promise<NewUserTrendPoint[]> {
    const userRepo = this.dataSource.getRepository(User);

    let dateGroupExpr: string;
    const driver = this.dataSource.options.type;

    if (driver === 'mysql' || driver === 'mariadb') {
      if (granularity === 'week') {
        dateGroupExpr = `DATE_FORMAT(user.createdAt, '%Y-%v')`;
      } else if (granularity === 'month') {
        dateGroupExpr = `DATE_FORMAT(user.createdAt, '%Y-%m')`;
      } else {
        dateGroupExpr = `DATE_FORMAT(user.createdAt, '%Y-%m-%d')`;
      }
    } else if (driver === 'postgres') {
      if (granularity === 'week') {
        dateGroupExpr = `TO_CHAR(user.createdAt, 'IYYY-IW')`;
      } else if (granularity === 'month') {
        dateGroupExpr = `TO_CHAR(user.createdAt, 'YYYY-MM')`;
      } else {
        dateGroupExpr = `TO_CHAR(user.createdAt, 'YYYY-MM-DD')`;
      }
    } else {
      dateGroupExpr = `DATE(user.createdAt)`;
    }

    const queryBuilder = userRepo
      .createQueryBuilder('user')
      .select([`${dateGroupExpr} as date`, `COUNT(user.id) as count`])
      .where('1=1');

    if (startDate) {
      queryBuilder.andWhere('user.createdAt >= :startDate', { startDate });
    }
    if (endDate) {
      queryBuilder.andWhere('user.createdAt <= :endDate', { endDate });
    }

    const results = await queryBuilder
      .groupBy(`${dateGroupExpr}`)
      .orderBy(`${dateGroupExpr}`, 'ASC')
      .getRawMany();

    return results.map((r) => ({
      date: r.date,
      count: Number(r.count) || 0,
    }));
  }

  async getUserRoleDistribution(): Promise<UserRoleDistribution[]> {
    const userRepo = this.dataSource.getRepository(User);

    const results = await userRepo
      .createQueryBuilder('user')
      .select(['user.role as role', 'COUNT(user.id) as count'])
      .groupBy('user.role')
      .getRawMany();

    const total = results.reduce((sum, r) => sum + (Number(r.count) || 0), 0);

    return results.map((r) => ({
      role: r.role,
      count: Number(r.count) || 0,
      percentage: total > 0 ? Math.round((Number(r.count) / total) * 10000) / 100 : 0,
    }));
  }

  async getUserActivityStats(days = 30): Promise<UserActivityStats> {
    const userRepo = this.dataSource.getRepository(User);
    const enrollmentRepo = this.dataSource.getRepository(Enrollment);
    const orderRepo = this.dataSource.getRepository(Order);
    const artworkRepo = this.dataSource.getRepository(Artwork);
    const commentRepo = this.dataSource.getRepository(ArtworkComment);

    const totalUsers = await userRepo.count();

    const activeSince = new Date();
    activeSince.setDate(activeSince.getDate() - days);

    const enrolledUsers = await enrollmentRepo
      .createQueryBuilder('enrollment')
      .select('COUNT(DISTINCT enrollment.userId)', 'count')
      .where('enrollment.createdAt >= :activeSince', { activeSince })
      .andWhere('enrollment.status != :status', { status: EnrollmentStatus.CANCELLED })
      .getRawOne();

    const purchasedUsers = await orderRepo
      .createQueryBuilder('order')
      .select('COUNT(DISTINCT order.userId)', 'count')
      .where('order.createdAt >= :activeSince', { activeSince })
      .andWhere('order.status = :status', { status: OrderStatus.PAID })
      .getRawOne();

    const artworkUsers = await artworkRepo
      .createQueryBuilder('artwork')
      .select('COUNT(DISTINCT artwork.userId)', 'count')
      .where('artwork.createdAt >= :activeSince', { activeSince })
      .getRawOne();

    const commentUsers = await commentRepo
      .createQueryBuilder('comment')
      .select('COUNT(DISTINCT comment.userId)', 'count')
      .where('comment.createdAt >= :activeSince', { activeSince })
      .getRawOne();

    const enrolledCount = Number(enrolledUsers?.count) || 0;
    const purchasedCount = Number(purchasedUsers?.count) || 0;
    const artworkCount = Number(artworkUsers?.count) || 0;
    const commentCount = Number(commentUsers?.count) || 0;

    const activeUsers = new Set<string>();
    const activeSinceIso = activeSince.toISOString();

    const enrolledUserIds = await enrollmentRepo
      .createQueryBuilder('enrollment')
      .select('DISTINCT enrollment.userId', 'userId')
      .where('enrollment.createdAt >= :activeSince', { activeSince: activeSinceIso })
      .andWhere('enrollment.status != :status', { status: EnrollmentStatus.CANCELLED })
      .getRawMany();

    const purchasedUserIds = await orderRepo
      .createQueryBuilder('order')
      .select('DISTINCT order.userId', 'userId')
      .where('order.createdAt >= :activeSince', { activeSince: activeSinceIso })
      .andWhere('order.status = :status', { status: OrderStatus.PAID })
      .getRawMany();

    const artworkUserIds = await artworkRepo
      .createQueryBuilder('artwork')
      .select('DISTINCT artwork.userId', 'userId')
      .where('artwork.createdAt >= :activeSince', { activeSince: activeSinceIso })
      .getRawMany();

    const commentUserIds = await commentRepo
      .createQueryBuilder('comment')
      .select('DISTINCT comment.userId', 'userId')
      .where('comment.createdAt >= :activeSince', { activeSince: activeSinceIso })
      .getRawMany();

    [...enrolledUserIds, ...purchasedUserIds, ...artworkUserIds, ...commentUserIds].forEach(
      (u) => {
        if (u.userId) activeUsers.add(u.userId);
      }
    );

    return {
      totalUsers,
      activeUsers: activeUsers.size,
      activeRate: totalUsers > 0 ? Math.round((activeUsers.size / totalUsers) * 10000) / 100 : 0,
      enrolledUsers: enrolledCount,
      purchasedUsers: purchasedCount,
      artworkUsers: artworkCount,
      commentUsers: commentCount,
    };
  }
}
