import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/Dashboard';
import UserManage from './pages/UserManage';
import CourseManage from './pages/CourseManage';
import ScheduleManage from './pages/ScheduleManage';
import MaterialManage from './pages/MaterialManage';
import OrderManage from './pages/OrderManage';
import ArtworkManage from './pages/ArtworkManage';
import CourseStats from './pages/Statistics/CourseStats';
import MaterialStats from './pages/Statistics/MaterialStats';
import RevenueStats from './pages/Statistics/RevenueStats';
import UserStats from './pages/Statistics/UserStats';

function App() {
  return (
    <Routes>
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="users" element={<UserManage />} />
        <Route path="courses" element={<CourseManage />} />
        <Route path="schedules" element={<ScheduleManage />} />
        <Route path="materials" element={<MaterialManage />} />
        <Route path="orders" element={<OrderManage />} />
        <Route path="artworks" element={<ArtworkManage />} />
        <Route path="statistics/course" element={<CourseStats />} />
        <Route path="statistics/material" element={<MaterialStats />} />
        <Route path="statistics/revenue" element={<RevenueStats />} />
        <Route path="statistics/user" element={<UserStats />} />
      </Route>
    </Routes>
  );
}

export default App;
