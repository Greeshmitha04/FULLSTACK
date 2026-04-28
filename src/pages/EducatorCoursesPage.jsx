import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import CourseCard from '../components/CourseCard';
import FormField from '../components/FormField';
import LoadingState from '../components/LoadingState';
import useAuth from '../hooks/useAuth';
import { getApiErrorMessage } from '../utils/api';
import { validateCourse } from '../utils/validators';

const initialCourse = {
  title: '',
  category: '',
  level: '',
  price: '',
  thumbnail: '',
  description: '',
};

export default function EducatorCoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(initialCourse);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ error: '', message: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) fetchCourses();
  }, [user?.id]);

  async function fetchCourses() {
    try {
      setLoading(true);
      const response = await api.get(`/api/courses/educator/${user.id}`);
      setCourses(response.data || []);
      setStatus({ error: '', message: '' });
    } catch (err) {
      setStatus({ error: getApiErrorMessage(err), message: '' });
    } finally {
      setLoading(false);
    }
  }

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const startEdit = (course) => {
    setEditingId(course.id);
    setForm({
      title: course.title || '',
      category: course.category || '',
      level: course.level || '',
      price: course.price || '',
      thumbnail: course.thumbnail || '',
      description: course.description || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(initialCourse);
    setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateCourse(form);
    setErrors(nextErrors);
    setStatus({ error: '', message: '' });
    if (Object.keys(nextErrors).length) return;

    try {
      if (editingId) {
        const response = await api.put(`/api/courses/${editingId}`, form);
        setCourses((prev) => prev.map((course) => course.id === editingId ? response.data : course));
        setStatus({ error: '', message: 'Course updated successfully' });
      } else {
        const response = await api.post(`/api/courses/educator/${user.id}`, form);
        setCourses((prev) => [response.data, ...prev]);
        setStatus({ error: '', message: 'Course created successfully' });
      }
      resetForm();
    } catch (err) {
      setStatus({ error: getApiErrorMessage(err), message: '' });
    }
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await api.delete(`/api/courses/${courseId}`);
      setCourses((prev) => prev.filter((course) => course.id !== courseId));
      setStatus({ error: '', message: 'Course deleted successfully' });
      if (editingId === courseId) resetForm();
    } catch (err) {
      setStatus({ error: getApiErrorMessage(err), message: '' });
    }
  };

  if (loading) return <LoadingState text="Loading your courses..." />;

  return (
    <section className="stack-lg">
      <div className="section-header">
        <div>
          <h1>Educator Course Manager</h1>
          <p className="muted">Create, update and delete courses using your Spring Boot backend.</p>
        </div>
      </div>

      <div className="card stack-md">
        <h2>{editingId ? 'Edit Course' : 'Create New Course'}</h2>
        <form onSubmit={handleSubmit} className="grid-2">
          <FormField label="Title" error={errors.title}>
            <input name="title" value={form.title} onChange={handleChange} />
          </FormField>
          <FormField label="Category" error={errors.category}>
            <input name="category" value={form.category} onChange={handleChange} />
          </FormField>
          <FormField label="Level" error={errors.level}>
            <input name="level" value={form.level} onChange={handleChange} />
          </FormField>
          <FormField label="Price" error={errors.price}>
            <input name="price" value={form.price} onChange={handleChange} placeholder="499.00" />
          </FormField>
          <FormField label="Thumbnail URL">
            <input name="thumbnail" value={form.thumbnail} onChange={handleChange} placeholder="https://..." />
          </FormField>
          <div />
          <FormField label="Description" error={errors.description}>
            <textarea name="description" value={form.description} onChange={handleChange} rows="5" />
          </FormField>
          <div className="row gap-sm wrap align-end">
            <button className="btn btn-primary">{editingId ? 'Update Course' : 'Create Course'}</button>
            {editingId ? <button type="button" className="btn btn-outline" onClick={resetForm}>Cancel</button> : null}
          </div>
        </form>
        {status.message ? <div className="form-success">{status.message}</div> : null}
        {status.error ? <div className="form-error">{status.error}</div> : null}
      </div>

      <div className="course-grid">
        {courses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            actions={
              <div className="row gap-sm wrap">
                <button className="btn btn-outline" onClick={() => startEdit(course)}>Edit</button>
                <button className="btn btn-danger" onClick={() => handleDelete(course.id)}>Delete</button>
                <Link className="btn btn-primary" to={`/educator/courses/${course.id}/manage`}>Modules & Assignments</Link>
              </div>
            }
          />
        ))}
      </div>
    </section>
  );
}
