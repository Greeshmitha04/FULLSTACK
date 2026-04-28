import { Link } from 'react-router-dom';

export default function CourseCard({ course, actions }) {
  return (
    <article className="course-card">
      <div className="course-image-wrap">
        {course.thumbnail ? (
          <img className="course-image" src={course.thumbnail} alt={course.title} />
        ) : (
          <div className="course-image placeholder">{course.title?.charAt(0)}</div>
        )}
      </div>
      <div className="course-content">
        <div className="course-meta">
          <span>{course.category}</span>
          <span>{course.level}</span>
        </div>
        <h3>{course.title}</h3>
        <p>{course.description}</p>
        <div className="course-footer">
          <strong>₹ {course.price}</strong>
          <span>{course.educator?.name || 'Educator'}</span>
        </div>
        <div className="row gap-sm wrap">
          <Link to={`/courses/${course.id}`} className="btn btn-primary">View Details</Link>
          {actions}
        </div>
      </div>
    </article>
  );
}
