import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStudentDashboardApi } from "../../api/dashboardApi";
import Loader from "../../components/common/Loader";
import StatCard from "../../components/common/StatCard";

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await getStudentDashboardApi();
        setData(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader fullScreen />;
  if (error) return <div className="container py-5"><div className="alert alert-danger">{error}</div></div>;

  const { stats, myCourses, pendingAssignments, recentQuizScores } = data;

  return (
    <div className="container py-4">
      <h2 className="mb-4">My Dashboard</h2>

      <div className="row">
        <StatCard icon="bi-journal-bookmark-fill" label="Enrolled Courses" value={stats.totalCourses} color="primary" />
        <StatCard icon="bi-check-circle-fill" label="Completed Courses" value={stats.completedCourses} color="success" />
        <StatCard icon="bi-file-earmark-text-fill" label="Pending Assignments" value={pendingAssignments.length} color="warning" />
        <StatCard icon="bi-patch-question-fill" label="Recent Quizzes" value={recentQuizScores.length} color="info" />
      </div>

      <div className="row mt-3">
        <div className="col-lg-6 mb-4">
          <div className="card h-100">
            <div className="card-header fw-semibold">My Courses</div>
            <ul className="list-group list-group-flush">
              {myCourses.map(({ course, progress, completed }) => (
                course && (
                  <li key={course._id} className="list-group-item">
                    <div className="d-flex justify-content-between align-items-center">
                      <Link to={`/student/courses/${course._id}`} className="fw-semibold text-decoration-none">
                        {course.title}
                      </Link>
                      {completed && <span className="badge bg-success">Completed</span>}
                    </div>
                    <div className="progress mt-2">
                      <div className="progress-bar" style={{ width: `${progress}%` }}></div>
                    </div>
                    <div className="small text-secondary mt-1">{progress}% complete</div>
                  </li>
                )
              ))}
              {myCourses.length === 0 && (
                <li className="list-group-item text-secondary">
                  You're not enrolled in any courses yet. <Link to="/courses">Browse courses</Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="col-lg-6 mb-4">
          <div className="card mb-4">
            <div className="card-header fw-semibold">Upcoming Assignments</div>
            <ul className="list-group list-group-flush">
              {pendingAssignments.map((a) => (
                <li key={a._id} className="list-group-item d-flex justify-content-between">
                  <span>{a.title}</span>
                  <span className="text-danger small">
                    Due {new Date(a.dueDate).toLocaleDateString()}
                  </span>
                </li>
              ))}
              {pendingAssignments.length === 0 && (
                <li className="list-group-item text-secondary">No upcoming assignments 🎉</li>
              )}
            </ul>
          </div>

          <div className="card">
            <div className="card-header fw-semibold">Recent Quiz Scores</div>
            <ul className="list-group list-group-flush">
              {recentQuizScores.map((attempt) => (
                <li key={attempt._id} className="list-group-item d-flex justify-content-between">
                  <span>{attempt.quizId?.title}</span>
                  <span className="fw-semibold">
                    {attempt.score} / {attempt.quizId?.totalMarks}
                  </span>
                </li>
              ))}
              {recentQuizScores.length === 0 && (
                <li className="list-group-item text-secondary">No quiz attempts yet</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;