import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import CourseCard from '../components/CourseCard';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import { getApiErrorMessage } from '../utils/api';

export default function CourseCatalogPage() {
  const [courses, setCourses] = useState([]);
  const [filters, setFilters] = useState({ search: '', category: 'ALL', level: 'ALL' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/courses/all');
      setCourses(response.data || []);
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const categories = useMemo(() => ['ALL', ...new Set(courses.map((course) => course.category).filter(Boolean))], [courses]);
  const levels = useMemo(() => ['ALL', ...new Set(courses.map((course) => course.level).filter(Boolean))], [courses]);

  const filteredCourses = useMemo(() => {
    const search = filters.search.toLowerCase();
    return courses.filter((course) => {
      const matchesSearch = !search || [course.title, course.category, course.level, course.description, course.educator?.name]
        .join(' ')
        .toLowerCase()
        .includes(search);
      const matchesCategory = filters.category === 'ALL' || course.category === filters.category;
      const matchesLevel = filters.level === 'ALL' || course.level === filters.level;
      return matchesSearch && matchesCategory && matchesLevel;
    });
  }, [courses, filters]);

  if (loading) return <LoadingState text="Loading courses..." />;

  return (
    <section className="stack-lg">
      <div className="section-header">
        <div>
          <h1>Course Catalog</h1>
          <p className="muted">All data is coming from your backend and database.</p>
        </div>
      </div>

      <div className="card filters-grid">
        <input
          placeholder="Search by title, category, level or educator"
          value={filters.search}
          onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
        />
        <select value={filters.category} onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
        <select value={filters.level} onChange={(e) => setFilters((prev) => ({ ...prev, level: e.target.value }))}>
          {levels.map((level) => <option key={level} value={level}>{level}</option>)}
        </select>
      </div>

      {error ? <div className="form-error">{error}</div> : null}

      {filteredCourses.length ? (
        <div className="course-grid">
          {filteredCourses.map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
      ) : (
        <EmptyState title="No courses found" description="Create courses from the educator dashboard or change your filters." />
      )}
    </section>
  );
}
