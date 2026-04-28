import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import EmptyState from '../components/EmptyState';
import FormField from '../components/FormField';
import LoadingState from '../components/LoadingState';
import { getApiErrorMessage } from '../utils/api';
import { validateAssignment, validateLesson, validateModule } from '../utils/validators';

const moduleInitial = { title: '' };
const lessonInitial = { title: '', duration: '', videoUrl: '', notes: '', downloadUrl: '' };
const assignmentInitial = { title: '', deadline: '', instructions: '', referenceFile: '' };

export default function ManageCoursePage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({ error: '', message: '' });

  const [moduleForm, setModuleForm] = useState(moduleInitial);
  const [editingModuleId, setEditingModuleId] = useState(null);

  const [lessonForms, setLessonForms] = useState({});
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [editingLessonModuleId, setEditingLessonModuleId] = useState(null);

  const [assignmentForm, setAssignmentForm] = useState(assignmentInitial);
  const [editingAssignmentId, setEditingAssignmentId] = useState(null);

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  async function fetchCourse() {
    try {
      setLoading(true);
      const response = await api.get(`/api/courses/${courseId}`);
      setCourse(response.data);
      setStatus({ error: '', message: '' });
    } catch (err) {
      setStatus({ error: getApiErrorMessage(err), message: '' });
    } finally {
      setLoading(false);
    }
  }

  const refreshCourse = async () => {
    const response = await api.get(`/api/courses/${courseId}`);
    setCourse(response.data);
  };

  const saveModule = async (event) => {
    event.preventDefault();
    const errors = validateModule(moduleForm);
    if (Object.keys(errors).length) return setStatus({ error: errors.title, message: '' });
    try {
      if (editingModuleId) {
        await api.put(`/api/courses/modules/${editingModuleId}`, moduleForm);
        setStatus({ error: '', message: 'Module updated successfully' });
      } else {
        await api.post(`/api/courses/${courseId}/modules`, moduleForm);
        setStatus({ error: '', message: 'Module created successfully' });
      }
      setModuleForm(moduleInitial);
      setEditingModuleId(null);
      await refreshCourse();
    } catch (err) {
      setStatus({ error: getApiErrorMessage(err), message: '' });
    }
  };

  const removeModule = async (moduleId) => {
    if (!window.confirm('Delete this module?')) return;
    try {
      await api.delete(`/api/courses/modules/${moduleId}`);
      setStatus({ error: '', message: 'Module deleted successfully' });
      await refreshCourse();
    } catch (err) {
      setStatus({ error: getApiErrorMessage(err), message: '' });
    }
  };

  const updateLessonForm = (moduleId, name, value) => {
    setLessonForms((prev) => ({
      ...prev,
      [moduleId]: { ...(prev[moduleId] || lessonInitial), [name]: value },
    }));
  };

  const startLessonEdit = (moduleId, lesson) => {
    setEditingLessonId(lesson.id);
    setEditingLessonModuleId(moduleId);
    setLessonForms((prev) => ({
      ...prev,
      [moduleId]: {
        title: lesson.title || '',
        duration: lesson.duration || '',
        videoUrl: lesson.videoUrl || '',
        notes: lesson.notes || '',
        downloadUrl: lesson.downloadUrl || '',
      }
    }));
  };

  const saveLesson = async (moduleId) => {
    const form = lessonForms[moduleId] || lessonInitial;
    const errors = validateLesson(form);
    if (Object.keys(errors).length) return setStatus({ error: errors[Object.keys(errors)[0]], message: '' });
    try {
      if (editingLessonId && editingLessonModuleId === moduleId) {
        await api.put(`/api/courses/lessons/${editingLessonId}`, form);
        setStatus({ error: '', message: 'Lesson updated successfully' });
      } else {
        await api.post(`/api/courses/${courseId}/modules/${moduleId}/lessons`, form);
        setStatus({ error: '', message: 'Lesson created successfully' });
      }
      setLessonForms((prev) => ({ ...prev, [moduleId]: lessonInitial }));
      setEditingLessonId(null);
      setEditingLessonModuleId(null);
      await refreshCourse();
    } catch (err) {
      setStatus({ error: getApiErrorMessage(err), message: '' });
    }
  };

  const removeLesson = async (lessonId) => {
    if (!window.confirm('Delete this lesson?')) return;
    try {
      await api.delete(`/api/courses/lessons/${lessonId}`);
      setStatus({ error: '', message: 'Lesson deleted successfully' });
      await refreshCourse();
    } catch (err) {
      setStatus({ error: getApiErrorMessage(err), message: '' });
    }
  };

  const saveAssignment = async (event) => {
    event.preventDefault();
    const errors = validateAssignment(assignmentForm);
    if (Object.keys(errors).length) return setStatus({ error: errors[Object.keys(errors)[0]], message: '' });
    try {
      if (editingAssignmentId) {
        await api.put(`/api/courses/assignments/${editingAssignmentId}`, assignmentForm);
        setStatus({ error: '', message: 'Assignment updated successfully' });
      } else {
        await api.post(`/api/courses/${courseId}/assignments`, assignmentForm);
        setStatus({ error: '', message: 'Assignment created successfully' });
      }
      setAssignmentForm(assignmentInitial);
      setEditingAssignmentId(null);
      await refreshCourse();
    } catch (err) {
      setStatus({ error: getApiErrorMessage(err), message: '' });
    }
  };

  const removeAssignment = async (assignmentId) => {
    if (!window.confirm('Delete this assignment?')) return;
    try {
      await api.delete(`/api/courses/assignments/${assignmentId}`);
      setStatus({ error: '', message: 'Assignment deleted successfully' });
      await refreshCourse();
    } catch (err) {
      setStatus({ error: getApiErrorMessage(err), message: '' });
    }
  };

  const startAssignmentEdit = (assignment) => {
    setEditingAssignmentId(assignment.id);
    setAssignmentForm({
      title: assignment.title || '',
      deadline: assignment.deadline || '',
      instructions: assignment.instructions || '',
      referenceFile: assignment.referenceFile || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) return <LoadingState text="Loading course manager..." />;
  if (!course) return <EmptyState title="Course not found" description="Unable to load this course." />;

  return (
    <section className="stack-lg">
      <div className="section-header">
        <div>
          <h1>Manage: {course.title}</h1>
          <p className="muted">Add modules, lessons and assignments. Changes are saved directly in the database.</p>
        </div>
      </div>

      {status.message ? <div className="form-success">{status.message}</div> : null}
      {status.error ? <div className="form-error">{status.error}</div> : null}

      <div className="grid-2">
        <div className="card stack-md">
          <h2>{editingModuleId ? 'Edit Module' : 'Add Module'}</h2>
          <form onSubmit={saveModule} className="stack-sm">
            <FormField label="Module title">
              <input value={moduleForm.title} onChange={(e) => setModuleForm({ title: e.target.value })} />
            </FormField>
            <div className="row gap-sm wrap">
              <button className="btn btn-primary">{editingModuleId ? 'Update Module' : 'Add Module'}</button>
              {editingModuleId ? <button type="button" className="btn btn-outline" onClick={() => { setEditingModuleId(null); setModuleForm(moduleInitial); }}>Cancel</button> : null}
            </div>
          </form>
        </div>

        <div className="card stack-md">
          <h2>{editingAssignmentId ? 'Edit Assignment' : 'Add Assignment'}</h2>
          <form onSubmit={saveAssignment} className="stack-sm">
            <FormField label="Title"><input value={assignmentForm.title} onChange={(e) => setAssignmentForm((prev) => ({ ...prev, title: e.target.value }))} /></FormField>
            <FormField label="Deadline"><input type="date" value={assignmentForm.deadline} onChange={(e) => setAssignmentForm((prev) => ({ ...prev, deadline: e.target.value }))} /></FormField>
            <FormField label="Instructions"><textarea rows="4" value={assignmentForm.instructions} onChange={(e) => setAssignmentForm((prev) => ({ ...prev, instructions: e.target.value }))} /></FormField>
            <FormField label="Reference file URL"><input value={assignmentForm.referenceFile} onChange={(e) => setAssignmentForm((prev) => ({ ...prev, referenceFile: e.target.value }))} /></FormField>
            <div className="row gap-sm wrap">
              <button className="btn btn-primary">{editingAssignmentId ? 'Update Assignment' : 'Add Assignment'}</button>
              {editingAssignmentId ? <button type="button" className="btn btn-outline" onClick={() => { setEditingAssignmentId(null); setAssignmentForm(assignmentInitial); }}>Cancel</button> : null}
            </div>
          </form>
        </div>
      </div>

      <div className="card stack-md">
        <h2>Modules & Lessons</h2>
        {course.modules?.length ? course.modules.map((module) => (
          <div key={module.id} className="nested-section stack-sm">
            <div className="list-row column-mobile">
              <div>
                <strong>{module.title}</strong>
                <p className="muted">{module.lessons?.length || 0} lessons</p>
              </div>
              <div className="row gap-sm wrap">
                <button className="btn btn-outline" onClick={() => { setEditingModuleId(module.id); setModuleForm({ title: module.title }); }}>Edit Module</button>
                <button className="btn btn-danger" onClick={() => removeModule(module.id)}>Delete Module</button>
              </div>
            </div>

            <div className="soft-card stack-sm">
              <h3>{editingLessonModuleId === module.id ? 'Edit Lesson' : 'Add Lesson'}</h3>
              <div className="grid-2 compact-grid">
                <FormField label="Lesson title"><input value={(lessonForms[module.id] || lessonInitial).title} onChange={(e) => updateLessonForm(module.id, 'title', e.target.value)} /></FormField>
                <FormField label="Duration"><input value={(lessonForms[module.id] || lessonInitial).duration} onChange={(e) => updateLessonForm(module.id, 'duration', e.target.value)} /></FormField>
                <FormField label="Video URL"><input value={(lessonForms[module.id] || lessonInitial).videoUrl} onChange={(e) => updateLessonForm(module.id, 'videoUrl', e.target.value)} /></FormField>
                <FormField label="Download URL"><input value={(lessonForms[module.id] || lessonInitial).downloadUrl} onChange={(e) => updateLessonForm(module.id, 'downloadUrl', e.target.value)} /></FormField>
              </div>
              <FormField label="Notes"><textarea rows="3" value={(lessonForms[module.id] || lessonInitial).notes} onChange={(e) => updateLessonForm(module.id, 'notes', e.target.value)} /></FormField>
              <div className="row gap-sm wrap">
                <button className="btn btn-primary" type="button" onClick={() => saveLesson(module.id)}>{editingLessonModuleId === module.id ? 'Update Lesson' : 'Add Lesson'}</button>
                {editingLessonModuleId === module.id ? <button className="btn btn-outline" type="button" onClick={() => { setEditingLessonId(null); setEditingLessonModuleId(null); setLessonForms((prev) => ({ ...prev, [module.id]: lessonInitial })); }}>Cancel</button> : null}
              </div>
            </div>

            {module.lessons?.length ? module.lessons.map((lesson) => (
              <div key={lesson.id} className="list-row column-mobile">
                <div>
                  <strong>{lesson.title}</strong>
                  <p className="muted">{lesson.duration}</p>
                </div>
                <div className="row gap-sm wrap">
                  <button className="btn btn-outline" onClick={() => startLessonEdit(module.id, lesson)}>Edit Lesson</button>
                  <button className="btn btn-danger" onClick={() => removeLesson(lesson.id)}>Delete Lesson</button>
                </div>
              </div>
            )) : <p className="muted">No lessons in this module yet.</p>}
          </div>
        )) : <p className="muted">No modules yet.</p>}
      </div>

      <div className="card stack-md">
        <h2>Assignments</h2>
        {course.assignments?.length ? course.assignments.map((assignment) => (
          <div key={assignment.id} className="list-row column-mobile">
            <div>
              <strong>{assignment.title}</strong>
              <p className="muted">Deadline: {assignment.deadline}</p>
            </div>
            <div className="row gap-sm wrap">
              <button className="btn btn-outline" onClick={() => startAssignmentEdit(assignment)}>Edit Assignment</button>
              <button className="btn btn-danger" onClick={() => removeAssignment(assignment.id)}>Delete Assignment</button>
            </div>
          </div>
        )) : <p className="muted">No assignments yet.</p>}
      </div>
    </section>
  );
}
