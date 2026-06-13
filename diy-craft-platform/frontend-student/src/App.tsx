import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import CourseList from './pages/CourseList';
import CourseDetail from './pages/CourseDetail';
import MaterialList from './pages/MaterialList';
import MaterialDetail from './pages/MaterialDetail';
import OrderCreate from './pages/OrderCreate';
import MyOrders from './pages/MyOrders';
import MyEnrollments from './pages/MyEnrollments';
import ArtworkUpload from './pages/ArtworkUpload';
import ArtworkList from './pages/ArtworkList';
import Profile from './pages/Profile';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/courses" element={<CourseList />} />
      <Route path="/courses/:id" element={<CourseDetail />} />
      <Route path="/materials" element={<MaterialList />} />
      <Route path="/materials/:id" element={<MaterialDetail />} />
      <Route path="/order/create" element={<OrderCreate />} />
      <Route path="/orders" element={<MyOrders />} />
      <Route path="/enrollments" element={<MyEnrollments />} />
      <Route path="/artwork/upload" element={<ArtworkUpload />} />
      <Route path="/artworks" element={<ArtworkList />} />
      <Route path="/profile" element={<Profile />} />
    </Routes>
  );
}

export default App;
