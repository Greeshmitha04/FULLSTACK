import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import CourseCard from '../components/CourseCard';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import useAuth from '../hooks/useAuth';
import { getApiErrorMessage } from '../utils/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [user?.id, user?.role]);

  async function loadData() {
    if (!user) return;
    try {
      setLoading(true);
      const dashboardPath = user.role === 'STUDENT'
        ? `/api/dashboard/student/${user.id}`
        : user.role === 'EDUCATOR'
          ? `/api/dashboard/educator/${user.id}`
          : '/api/dashboard/admin';

      const dashboardResponse = await api.get(dashboardPath);
      setDashboard(dashboardResponse.data);

      if (user.role === 'EDUCATOR') {
        const myCourses = await api.get(`/api/courses/educator/${user.id}`);
        setCourses(myCourses.data || []);
      } else {
        const allCourses = await api.get('/api/courses/all');
        setCourses(allCourses.data || []);
      }
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <LoadingState text="Loading dashboard..." />;

  const statCards = user.role === 'STUDENT'
    ? [
        ['Enrolled Courses', dashboard?.enrolledCourses],
        ['Completed Lessons', dashboard?.completedLessons],
        ['Submitted Assignments', dashboard?.submittedAssignments],
      ]
    : user.role === 'EDUCATOR'
      ? [
          ['My Courses', dashboard?.myCourses],
          ['Total Enrollments', dashboard?.totalEnrollments],
          ['Submissions', dashboard?.submissions],
        ]
      : [
          ['Total Users', dashboard?.totalUsers],
          ['Total Courses', dashboard?.totalCourses],
          ['Total Enrollments', dashboard?.totalEnrollments],
          ['Students', dashboard?.totalStudents],
          ['Educators', dashboard?.totalEducators],
          ['Admins', dashboard?.totalAdmins],
        ];

  return (
    <section className="stack-lg">
      <div className="section-header">
        <div>
          <h1>{user.role} Dashboard</h1>
          <p className="muted">Welcome back, {user.name}.</p>
        </div>
        {user.role === 'EDUCATOR' ? <Link className="btn btn-primary" to="/educator/courses">Open Course Manager</Link> : null}
        {user.role === 'STUDENT' ? <Link className="btn btn-primary" to="/student/learning">Open My Learning</Link> : null}
      </div>

      {error ? <div className="form-error">{error}</div> : null}

      <div className="stats-grid">
        {statCards.map(([label, value]) => (
          <div key={label} className="stat-card">
            <span>{label}</span>
            <strong>{value ?? 0}</strong>
          </div>
        ))}
      </div>

      {courses.length ? (
        <div className="course-grid">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              actions={user.role === 'EDUCATOR' ? <Link className="btn btn-outline" to={`/educator/courses/${course.id}/manage`}>Manage</Link> : null}
            />
          ))}
        </div>
      ) : (
        <EmptyState title="No data yet" description="Create or enroll in courses to see them here." />
      )}
    </section>
  );
}
