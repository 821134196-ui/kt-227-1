export interface LoginParams {
  username: string;
  password: string;
}

export interface RegisterParams {
  username: string;
  email: string;
  password: string;
  nickname?: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  phone?: string;
  avatar?: string;
  nickname?: string;
  role: 'student' | 'instructor' | 'admin';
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
  createdAt?: string;
}

export interface CourseCategory {
  id: number;
  name: string;
  description?: string;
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
}

export interface MaterialPackage {
  id: number;
  name: string;
  description?: string;
  coverImage?: string;
  category?: string;
  price: number;
  status: 'active' | 'inactive';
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

export interface Enrollment {
  id: number;
  userId: number;
  user?: User;
  courseId: number;
  course?: Course;
  scheduleId: number;
  schedule?: CourseSchedule;
  status: 'enrolled' | 'completed' | 'cancelled';
  enrolledAt?: string;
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
  reviewComment?: string;
  likesCount: number;
  createdAt?: string;
}

export interface Tag {
  id: number;
  name: string;
  color?: string;
}

export interface Comment {
  id: number;
  artworkId: number;
  userId: number;
  user?: User;
  content: string;
  createdAt?: string;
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
