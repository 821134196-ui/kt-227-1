import request from '../utils/request';

export const getOverviewStats = () => {
  return request.get<any, {
    totalUsers: number;
    totalCourses: number;
    totalOrders: number;
    totalRevenue: number;
    todayNewUsers: number;
    todayOrders: number;
    todayRevenue: number;
  }>('/admin/stats/overview');
};

export const getCourseStats = () => {
  return request.get<any, {
    topCourses: { id: number; title: string; enrollments: number; fillRate: number }[];
    categoryDistribution: { category: string; count: number }[];
    overallFillRate: number;
  }>('/admin/stats/course');
};

export const getMaterialStats = () => {
  return request.get<any, {
    topMaterials: { id: number; name: string; sales: number; revenue: number }[];
    lowStockItems: { id: number; name: string; skuName: string; stock: number }[];
    categorySales: { category: string; sales: number }[];
  }>('/admin/stats/material');
};

export const getRevenueStats = () => {
  return request.get<any, {
    monthlyRevenue: { month: string; courseRevenue: number; materialRevenue: number; total: number }[];
    revenueComposition: { type: string; amount: number; percentage: number }[];
    totalRevenue: number;
    yoyGrowth: number;
  }>('/admin/stats/revenue');
};

export const getUserStats = () => {
  return request.get<any, {
    userGrowth: { date: string; newUsers: number; totalUsers: number }[];
    roleDistribution: { role: string; count: number; percentage: number }[];
    activeUsers: { daily: number; weekly: number; monthly: number };
  }>('/admin/stats/user');
};
