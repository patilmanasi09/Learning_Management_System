import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getCourseByIdApi } from "../../api/courseApi";
import { getLecturesApi } from "../../api/lectureApi";
import { enrollApi, getMyEnrollmentsApi } from "../../api/enrollmentApi";
import Loader from "../../components/common/Loader";

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [hasAccess, setHasAccess] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [{ data: courseData }, { data: lectureData }, { data: enrollmentData }] = await Promise.all([
        getCourseByIdApi(id),
        getLecturesApi(id),
        getMyEnrollmentsApi().catch(() => ({ data: { enrollments: [] } })), // guest-safe
      ]);
      setCourse(courseData.course);
      setLectures(lectureData.lectures);
      setHasAccess(lectureData.hasAccess);
      setIsEnrolled(
        enrollmentData.enrollments.some((e) => e.courseId?._id === id)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load course");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await enrollApi(id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Enrollment failed");
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <Loader fullScreen />;
  if (!course) return <div className="container py-5"><div className="alert alert-danger">Course not found</div></div>;

  return (
    <div className="container py-4">
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row">
        <div className="col-lg-8">
          <span className="badge bg-light text-dark mb-2 text-capitalize">{course.category}</span>
          <h2>{course.title}</h2>
          <p className="text-secondary">{course.description}</p>
          <p className="small">
            <i className="bi bi-person me-1"></i>Instructor: {course.instructorId?.name}
          </p>
        </div>

        <div className="col-lg-4">
          <div className="card">
            <div className="card-body text-center">
              <h4 className="text-primary mb-3">
                {course.price > 0 ? `$${course.price}` : "Free"}
              </h4>
              {isEnrolled ? (
                <button className="btn btn-success w-100" disabled>
                  <i className="bi bi-check-circle me-1"></i> Enrolled
                </button>
              ) : (
                <button className="btn btn-primary w-100" onClick={handleEnroll} disabled={enrolling}>
                  {enrolling ? "Enrolling..." : "Enroll Now"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-4">
        <div className="card-header fw-semibold">Course Content ({lectures.length} lectures)</div>
        <ul className="list-group list-group-flush">
          {lectures.map((l, idx) => (
            <li key={l._id} className="list-group-item d-flex justify-content-between align-items-center">
              <span>
                {idx + 1}. {l.title}
                {l.locked && <i className="bi bi-lock-fill ms-2 text-secondary"></i>}
              </span>
              {hasAccess && isEnrolled ? (
                <Link to={`/student/courses/${id}/lecture/${l._id}`} className="btn btn-sm btn-outline-primary">
                  Watch
                </Link>
              ) : (
                <span className="text-secondary small">
                  {course.price > 0 ? "Enroll to unlock" : "Preview"}
                </span>
              )}
            </li>
          ))}
          {lectures.length === 0 && (
            <li className="list-group-item text-secondary">No lectures added yet.</li>
          )}
        </ul>
      </div>

      {isEnrolled && (
        <div className="mt-4 d-flex gap-2">
          <Link to={`/student/courses/${id}/assignments`} className="btn btn-outline-secondary">
            <i className="bi bi-file-earmark-text me-1"></i> Assignments
          </Link>
          <Link to={`/student/courses/${id}/quizzes`} className="btn btn-outline-secondary">
            <i className="bi bi-patch-question me-1"></i> Quizzes
          </Link>
        </div>
      )}
    </div>
  );
};

export default CourseDetail;