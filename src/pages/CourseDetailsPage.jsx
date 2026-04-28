import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import EmptyState from '../components/EmptyState';
import FormField from '../components/FormField';
import LoadingState from '../components/LoadingState';
import useAuth from '../hooks/useAuth';
import { getApiErrorMessage } from '../utils/api';
import { validateReview, validateSubmission } from '../utils/validators';

const reviewInitial = { feedback: '', grade: '' };
const submissionInitial = { submissionText: '', fileName: '' };

export default function CourseDetailsPage() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [enrollments, setEnrollments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [submissionForms, setSubmissionForms] = useState({});
  const [reviewForms, setReviewForms] = useState({});
  const [progressIds, setProgressIds] = useState([]);

  const isStudent = user?.role === 'STUDENT';
  const isEducator = user?.role === 'EDUCATOR';
  const isOwner = isEducator && user?.id === course?.educator?.id;

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  useEffect(() => {
    if (!course || !user) return;
    if (isStudent) fetchMyEnrollments();
    if (isOwner) fetchCourseSubmissions();
  }, [course, user]);

  const enrolledCourseIds = useMemo(() => enrollments.map((item) => item.course?.id), [enrollments]);
  const isEnrolled = enrolledCourseIds.includes(Number(courseId));
  const currentEnrollment = enrollments.find((item) => item.course?.id === Number(courseId));

  async function fetchCourse() {
    try {
      setLoading(true);
      const response = await api.get(`/api/courses/${courseId}`);
      setCourse(response.data);
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function fetchMyEnrollments() {
    try {
      const response = await api.get(`/api/enrollments/student/${user.id}`);
      setEnrollments(response.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function fetchCourseSubmissions() {
    try {
      const response = await api.get(`/api/submissions/course/${courseId}`);
      setSubmissions(response.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  const handleEnroll = async () => {
    try {
      const response = await api.post('/api/enrollments', { studentId: user.id, courseId: Number(courseId) });
      setEnrollments((prev) => [...prev, response.data]);
      setMessage('Enrollment successful');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const markComplete = async (lessonId) => {
    if (!currentEnrollment) return;
    try {
      await api.patch(`/api/progress/${user.id}/${courseId}/lessons/${lessonId}`);
      setProgressIds((prev) => [...new Set([...prev, lessonId])]);
      setMessage('Lesson marked as completed');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleSubmissionChange = (assignmentId, name, value) => {
    setSubmissionForms((prev) => ({
      ...prev,
      [assignmentId]: { ...(prev[assignmentId] || submissionInitial), [name]: value },
    }));
  };

  const submitAssignment = async (assignmentId) => {
    const form = submissionForms[assignmentId] || submissionInitial;
    const errors = validateSubmission(form);
    if (Object.keys(errors).length) {
      setError(errors[Object.keys(errors)[0]]);
      return;
    }
    try {
      await api.post('/api/submissions', {
        studentId: user.id,
        courseId: Number(courseId),
        assignmentId,
        submissionText: form.submissionText,
        fileName: form.fileName,
      });
      setMessage('Assignment submitted successfully');
      handleSubmissionChange(assignmentId, 'submissionText', '');
      handleSubmissionChange(assignmentId, 'fileName', '');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleReviewChange = (submissionId, name, value) => {
    setReviewForms((prev) => ({
      ...prev,
      [submissionId]: { ...(prev[submissionId] || reviewInitial), [name]: value },
    }));
  };

  const reviewSubmission = async (submissionId) => {
    const form = reviewForms[submissionId] || reviewInitial;
    const errors = validateReview(form);
    if (Object.keys(errors).length) {
      setError(errors[Object.keys(errors)[0]]);
      return;
    }
    try {
      const response = await api.patch(`/api/submissions/${submissionId}/review`, {
        feedback: form.feedback,
        grade: Number(form.grade),
      });
      setSubmissions((prev) => prev.map((item) => item.id === submissionId ? response.data : item));
      setMessage('Submission reviewed');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  if (loading) return <LoadingState text="Loading course details..." />;
  if (!course) return <EmptyState title="Course not found" description="The requested course does not exist." />;

  return (
    <section className="stack-lg">
      <div className="detail-hero card">
        <div className="detail-copy stack-md">
          <div className="course-meta"><span>{course.category}</span><span>{course.level}</span></div>
          <h1>{course.title}</h1>
          <p>{course.description}</p>
          <div className="row gap-md wrap">
            <strong>₹ {course.price}</strong>
            <span>Educator: {course.educator?.name}</span>
          </div>
          {message ? <div className="form-success">{message}</div> : null}
          {error ? <div className="form-error">{error}</div> : null}
          <div className="row gap-sm wrap">
            {isStudent && !isEnrolled && <button className="btn btn-primary" onClick={handleEnroll}>Enroll Now</button>}
            {isOwner && <Link className="btn btn-outline" to={`/educator/courses/${course.id}/manage`}>Manage Course</Link>}
          </div>
        </div>
        {course.thumbnail ? <img className="detail-image" src={course.thumbnail} alt={course.title} /> : null}
      </div>

      <div className="grid-2">
        <div className="card stack-md">
          <h2>Modules & Lessons</h2>
          {course.modules?.length ? course.modules.map((module) => (
            <div key={module.id} className="nested-section">
              <h3>{module.title}</h3>
              {module.lessons?.length ? module.lessons.map((lesson) => (
                <div key={lesson.id} className="list-row column-mobile">
                  <div>
                    <strong>{lesson.title}</strong>
                    <p className="muted">Duration: {lesson.duration}</p>
                    {lesson.notes ? <p>{lesson.notes}</p> : null}
                    <div className="row gap-sm wrap">
                      {lesson.videoUrl ? <a className="btn btn-ghost" href={lesson.videoUrl} target="_blank" rel="noreferrer">Video</a> : null}
                      {lesson.downloadUrl ? <a className="btn btn-ghost" href={lesson.downloadUrl} target="_blank" rel="noreferrer">Download</a> : null}
                    </div>
                  </div>
                  {isStudent && isEnrolled ? (
                    <button className="btn btn-outline" onClick={() => markComplete(lesson.id)} disabled={progressIds.includes(lesson.id)}>
                      {progressIds.includes(lesson.id) ? 'Completed' : 'Mark Complete'}
                    </button>
                  ) : null}
                </div>
              )) : <p className="muted">No lessons yet.</p>}
            </div>
          )) : <p className="muted">No modules yet.</p>}
        </div>

        <div className="card stack-md">
          <h2>Assignments</h2>
          {course.assignments?.length ? course.assignments.map((assignment) => (
            <div key={assignment.id} className="nested-section stack-sm">
              <div className="list-row column-mobile">
                <div>
                  <strong>{assignment.title}</strong>
                  <p className="muted">Deadline: {assignment.deadline}</p>
                </div>
                {assignment.referenceFile ? <a className="btn btn-ghost" href={assignment.referenceFile} target="_blank" rel="noreferrer">Reference</a> : null}
              </div>
              <p>{assignment.instructions}</p>
              {isStudent && isEnrolled ? (
                <div className="stack-sm card soft-card">
                  <FormField label="Submission text">
                    <textarea
                      value={(submissionForms[assignment.id] || submissionInitial).submissionText}
                      onChange={(e) => handleSubmissionChange(assignment.id, 'submissionText', e.target.value)}
                      rows="4"
                    />
                  </FormField>
                  <FormField label="File name (optional)">
                    <input
                      value={(submissionForms[assignment.id] || submissionInitial).fileName}
                      onChange={(e) => handleSubmissionChange(assignment.id, 'fileName', e.target.value)}
                      placeholder="notes.pdf"
                    />
                  </FormField>
                  <button className="btn btn-primary" onClick={() => submitAssignment(assignment.id)}>Submit Assignment</button>
                </div>
              ) : null}
            </div>
          )) : <p className="muted">No assignments yet.</p>}
        </div>
      </div>

      {isOwner ? (
        <div className="card stack-md">
          <h2>Submissions Received</h2>
          {submissions.length ? submissions.map((submission) => (
            <div key={submission.id} className="nested-section stack-sm">
              <div className="list-row column-mobile">
                <div>
                  <strong>{submission.assignment?.title}</strong>
                  <p className="muted">Student: {submission.enrollment?.student?.name}</p>
                </div>
                <span className="user-pill">Grade: {submission.grade ?? 'Pending'}</span>
              </div>
              <p>{submission.submissionText}</p>
              {submission.fileName ? <p className="muted">File: {submission.fileName}</p> : null}
              <div className="grid-2 compact-grid">
                <FormField label="Feedback">
                  <textarea
                    value={(reviewForms[submission.id] || { ...reviewInitial, feedback: submission.feedback || '', grade: submission.grade ?? '' }).feedback}
                    onChange={(e) => handleReviewChange(submission.id, 'feedback', e.target.value)}
                  />
                </FormField>
                <FormField label="Grade">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={(reviewForms[submission.id] || { ...reviewInitial, feedback: submission.feedback || '', grade: submission.grade ?? '' }).grade}
                    onChange={(e) => handleReviewChange(submission.id, 'grade', e.target.value)}
                  />
                </FormField>
              </div>
              <button className="btn btn-primary" onClick={() => reviewSubmission(submission.id)}>Save Review</button>
            </div>
          )) : <p className="muted">No submissions yet.</p>}
        </div>
      ) : null}
    </section>
  );
}
