import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getInstructorDashboardApi } from "../../api/dashboardApi";
import { deleteCourseApi } from "../../api/courseApi";
import Loader from "../../components/common/Loader";
import StatCard from "../../components/common/StatCard";

const InstructorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchData = async () => {
    try {
      const { data } = await getInstructorDashboardApi();
      setData(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteCourse = async (courseId, title) => {
    const confirmed = window.confirm(
      `Delete "${title}"? This will permanently remove its lectures, assignments, quizzes, and enrollments.`
    );
    if (!confirmed) return;

    setDeletingId(courseId);
    try {
      await deleteCourseApi(courseId);
      await fetchData(); // refresh stats + list after deletion
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete course");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Loader fullScreen />;
  if (error) return <div className="container py-5"><div className="alert alert-danger">{error}</div></div>;

  const { stats, myCourses, quizPerformance, coursePerformance } = data;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Instructor Dashboard</h2>
        <Link to="/instructor/courses/create" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1"></i> New Course
        </Link>
      </div>

      <div className="row">
        <StatCard icon="bi-journal-bookmark-fill" label="My Courses" value={stats.totalCourses} color="primary" />
        <StatCard icon="bi-people-fill" label="Total Students" value={stats.totalStudents} color="success" />
        <StatCard icon="bi-hourglass-split" label="Pending Grading" value={stats.pendingSubmissions} color="warning" />
      </div>

      <div className="row mt-3">
        <div className="col-lg-6 mb-4">
          <div className="card h-100">
            <div className="card-header fw-semibold">My Courses</div>
            <ul className="list-group list-group-flush">
              {myCourses.map((c) => (
                <li key={c._id} className="list-group-item d-flex justify-content-between align-items-center">
                  <div>
                    <Link to={`/instructor/courses/${c._id}`} className="fw-semibold text-decoration-none">
                      {c.title}
                    </Link>
                    <div className="text-secondary small text-capitalize">{c.category}</div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <span className={`badge ${c.published ? "bg-success" : "bg-secondary"}`}>
                      {c.published ? "Published" : "Draft"}
                    </span>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      title="Delete course"
                      disabled={deletingId === c._id}
                      onClick={() => handleDeleteCourse(c._id, c.title)}
                    >
                      {deletingId === c._id ? (
                        <span className="spinner-border spinner-border-sm" />
                      ) : (
                        <i className="bi bi-trash"></i>
                      )}
                    </button>
                  </div>
                </li>
              ))}
              {myCourses.length === 0 && (
                <li className="list-group-item text-secondary">You haven't created any courses yet.</li>
              )}
            </ul>
          </div>
        </div>

        <div className="col-lg-6 mb-4">
          <div className="card h-100">
            <div className="card-header fw-semibold">Course Performance</div>
            <ul className="list-group list-group-flush">
              {coursePerformance.map((c) => (
                <li key={c._id} className="list-group-item">
                  <div className="d-flex justify-content-between">
                    <span className="fw-semibold">{c.courseTitle}</span>
                    <span className="text-secondary">{c.studentCount} students</span>
                  </div>
                  <div className="progress mt-2">
                    <div className="progress-bar bg-success" style={{ width: `${c.avgProgress}%` }}></div>
                  </div>
                  <div className="small text-secondary mt-1">
                    Avg. progress: {c.avgProgress}% • {c.completedCount} completed
                  </div>
                </li>
              ))}
              {coursePerformance.length === 0 && (
                <li className="list-group-item text-secondary">No enrollment data yet</li>
              )}
            </ul>
          </div>
        </div>

        <div className="col-12 mb-4">
          <div className="card">
            <div className="card-header fw-semibold">Quiz Performance</div>
            <div className="table-responsive">
              <table className="table mb-0 align-middle">
                <thead>
                  <tr>
                    <th>Quiz</th>
                    <th>Attempts</th>
                    <th>Avg. Score</th>
                  </tr>
                </thead>
                <tbody>
                  {quizPerformance.map((q) => (
                    <tr key={q._id}>
                      <td>{q.quizTitle}</td>
                      <td>{q.attempts}</td>
                      <td>{q.avgScore} / {q.totalMarks}</td>
                    </tr>
                  ))}
                  {quizPerformance.length === 0 && (
                    <tr><td colSpan="3" className="text-secondary">No quiz attempts yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructorDashboard;