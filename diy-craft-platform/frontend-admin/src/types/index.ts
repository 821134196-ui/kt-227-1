export interface User {
  id: number;
  username: string;
  email: string;
  phone?: string;
  avatar?: string;
  nickname?: string;
  role: 'student' | 'instructor' | 'admin';
  status: 'active' | 'disabled';
  createdAt?: string;
}

export interface Course {
  id: number;
  title: string;
  description?: string;
  coverImage?: string;
  categoryId?: number;
  category?: CourseCategory;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  price: number;
  duration?: number;
  instructorId?: number;
  instructor?: User;
  status: 'draft' | 'published' | 'offline';
  totalEnrollments: number;
  createdAt?: string;
}

export interface CourseCategory {
  id: number;
  name: string;
  description?: string;
  sort?: number;
}

export interface CourseSchedule {
  id: number;
  courseId: number;
  course?: Course;
  classroomId?: number;
  classroom?: Classroom;
  startTime: string;
  endTime: string;
  capacity: number;
  enrolledCount: number;
  status: 'available' | 'full' | 'cancelled';
}

export interface Classroom {
  id: number;
  name: string;
  location?: string;
  capacity: number;
  status: 'active' | 'disabled';
}

export interface MaterialPackage {
  id: number;
  name: string;
  description?: string;
  coverImage?: string;
  category?: string;
  price: number;
  status: 'active' | 'inactive';
  totalStock: number;
  totalSales: number;
  skus?: MaterialSKU[];
  createdAt?: string;
}

export interface MaterialSKU {
  id: number;
  packageId: number;
  skuName: string;
  price: number;
  stock: number;
  attributes?: Record<string, string>;
}

export interface Order {
  id: number;
  orderNo: string;
  userId: number;
  user?: User;
  courseId?: number;
  course?: Course;
  scheduleId?: number;
  schedule?: CourseSchedule;
  materialPackageId?: number;
  materialPackage?: MaterialPackage;
  skuId?: number;
  sku?: MaterialSKU;
  totalAmount: number;
  status: 'pending' | 'paid' | 'cancelled' | 'refunded';
  paymentMethod?: string;
  paidAt?: string;
  createdAt?: string;
}

export interface Artwork {
  id: number;
  userId: number;
  user?: User;
  title: string;
  description?: string;
  images: string[];
  courseId?: number;
  course?: Course;
  tags?: Tag[];
  status: 'pending' | 'approved' | 'rejected';
  likesCount: number;
  commentsCount: number;
  createdAt?: string;
}

export interface Tag {
  id: number;
  name: string;
  color?: string;
  usageCount: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
