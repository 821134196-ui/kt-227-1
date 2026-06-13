export interface User {
  id: number;
  username: string;
  email: string;
  phone?: string;
  avatar?: string;
  nickname?: string;
  role: 'student' | 'instructor' | 'admin';
  bio?: string;
  specialties?: string[];
  createdAt?: string;
}

export interface Course {
  id: number;
  title: string;
  description?: string;
  coverImage?: string;
  categoryId?: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  price: number;
  duration?: number;
  instructorId?: number;
  status: 'draft' | 'published' | 'offline';
  totalEnrollments: number;
  createdAt?: string;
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
  status: 'pending' | 'approved' | 'rejected';
  reviewComment?: string;
  likesCount: number;
  createdAt?: string;
}

export interface Review {
  id: number;
  courseId: number;
  course?: Course;
  userId: number;
  user?: User;
  rating: number;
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
