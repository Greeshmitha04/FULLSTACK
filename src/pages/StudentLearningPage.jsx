import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import CourseCard from '../components/CourseCard';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import useAuth from '../hooks/useAuth';
import { getApiErrorMessage } from '../utils/api';

export default function StudentLearningPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [user?.id]);

  async function loadData() {
    try {
      setLoading(true);
      const [dashboardResponse, enrollmentsResponse] = await Promise.all([
        api.get(`/api/dashboard/student/${user.id}`),
        api.get(`/api/enrollments/student/${user.id}`),
      ]);
      setDashboard(dashboardResponse.data);
      setEnrollments(enrollmentsResponse.data || []);
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <LoadingState text="Loading your learning area..." />;

  return (
    <section className="stack-lg">
      <div className="section-header">
        <div>
          <h1>My Learning</h1>
          <p className="muted">Track enrolled courses, lessons and submissions.</p>
        </div>
      </div>

      {error ? <div className="form-error">{error}</div> : null}

      <div className="stats-grid">
        <div className="stat-card"><span>Enrolled Courses</span><strong>{dashboard?.enrolledCourses ?? 0}</strong></div>
        <div className="stat-card"><span>Completed Lessons</span><strong>{dashboard?.completedLessons ?? 0}</strong></div>
        <div className="stat-card"><span>Submitted Assignments</span><strong>{dashboard?.submittedAssignments ?? 0}</strong></div>
      </div>

      {enrollments.length ? (
        <div className="course-grid">
          {enrollments.map((enrollment) => (
            <CourseCard
              key={enrollment.id}
              course={enrollment.course}
              actions={<Link className="btn btn-outline" to={`/courses/${enrollment.course?.id}`}>Continue Learning</Link>}
            />
          ))}
        </div>
      ) : (
        <EmptyState title="No enrolled courses" description="Browse courses and enroll to start learning." />
      )}
    </section>
  );
}
