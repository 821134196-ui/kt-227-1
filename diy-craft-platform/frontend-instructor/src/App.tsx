import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import CourseManage from './pages/CourseManage';
import ScheduleManage from './pages/ScheduleManage';
import EnrollmentList from './pages/EnrollmentList';
import ArtworkReview from './pages/ArtworkReview';
import InstructorProfile from './pages/InstructorProfile';
import Reviews from './pages/Reviews';

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="courses" element={<CourseManage />} />
        <Route path="schedules" element={<ScheduleManage />} />
        <Route path="enrollments" element={<EnrollmentList />} />
        <Route path="artworks" element={<ArtworkReview />} />
        <Route path="profile" element={<InstructorProfile />} />
        <Route path="reviews" element={<Reviews />} />
      </Route>
    </Routes>
  );
}

export default App;
