import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CourseCatalogPage from './pages/CourseCatalogPage';
import CourseDetailsPage from './pages/CourseDetailsPage';
import DashboardPage from './pages/DashboardPage';
import EducatorCoursesPage from './pages/EducatorCoursesPage';
import ManageCoursePage from './pages/ManageCoursePage';
import StudentLearningPage from './pages/StudentLearningPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout><LandingPage /></Layout>} />
      <Route path="/login" element={<Layout><LoginPage /></Layout>} />
      <Route path="/register" element={<Layout><RegisterPage /></Layout>} />
      <Route path="/courses" element={<Layout><CourseCatalogPage /></Layout>} />
      <Route path="/courses/:courseId" element={<Layout><CourseDetailsPage /></Layout>} />

      <Route path="/dashboard" element={<ProtectedRoute><Layout><DashboardPage /></Layout></ProtectedRoute>} />
      <Route path="/student/learning" element={<RoleRoute allowedRoles={["STUDENT"]}><Layout><StudentLearningPage /></Layout></RoleRoute>} />
      <Route path="/educator/courses" element={<RoleRoute allowedRoles={["EDUCATOR"]}><Layout><EducatorCoursesPage /></Layout></RoleRoute>} />
      <Route path="/educator/courses/:courseId/manage" element={<RoleRoute allowedRoles={["EDUCATOR"]}><Layout><ManageCoursePage /></Layout></RoleRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
