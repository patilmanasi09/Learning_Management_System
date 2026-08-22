import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminDashboardApi } from "../../api/dashboardApi";
import Loader from "../../components/common/Loader";
import StatCard from "../../components/common/StatCard";

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await getAdminDashboardApi();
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

  const { stats, recentRegistrations, courseReports } = data;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
  <h2 className="mb-0">Admin Dashboard</h2>
  <div className="d-flex gap-2">
    <Link to="/admin/users" className="btn btn-outline-primary btn-sm">Manage Users</Link>
    <Link to="/admin/courses" className="btn btn-outline-primary btn-sm">Manage Courses</Link>
  </div>
</div>
      <div className="row">
        <StatCard icon="bi-people-fill" label="Total Students" value={stats.totalStudents} color="primary" />
        <StatCard icon="bi-person-badge-fill" label="Total Instructors" value={stats.totalInstructors} color="success" />
        <StatCard icon="bi-journal-bookmark-fill" label="Total Courses" value={stats.totalCourses} color="warning" />
        <StatCard icon="bi-clipboard-check-fill" label="Total Enrollments" value={stats.totalEnrollments} color="info" />
      </div>

      <div className="row mt-3">
        <div className="col-lg-6 mb-4">
          <div className="card h-100">
            <div className="card-header fw-semibold">Recent Registrations</div>
            <ul className="list-group list-group-flush">
              {recentRegistrations.map((u) => (
                <li key={u._id} className="list-group-item d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-semibold">{u.name}</div>
                    <div className="text-secondary small">{u.email}</div>
                  </div>
                  <span className="badge bg-light text-dark text-capitalize">{u.role}</span>
                </li>
              ))}
              {recentRegistrations.length === 0 && (
                <li className="list-group-item text-secondary">No recent registrations</li>
              )}
            </ul>
          </div>
        </div>

        <div className="col-lg-6 mb-4">
          <div className="card h-100">
            <div className="card-header fw-semibold">Top Courses by Enrollment</div>
            <ul className="list-group list-group-flush">
              {courseReports.map((c) => (
                <li key={c._id} className="list-group-item">
                  <div className="d-flex justify-content-between">
                    <span className="fw-semibold">{c.courseTitle}</span>
                    <span className="text-secondary">{c.enrollmentCount} students</span>
                  </div>
                  <div className="progress mt-2">
                    <div
                      className="progress-bar"
                      style={{ width: `${c.avgProgress}%` }}
                    ></div>
                  </div>
                  <div className="small text-secondary mt-1">Avg. progress: {c.avgProgress}%</div>
                </li>
              ))}
              {courseReports.length === 0 && (
                <li className="list-group-item text-secondary">No course data yet</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
