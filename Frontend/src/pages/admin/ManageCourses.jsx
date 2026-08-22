import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCoursesApi, deleteCourseApi } from "../../api/courseApi";
import Loader from "../../components/common/Loader";

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const loadCourses = async () => {
    try {
      setLoading(true);

      const { data } = await getCoursesApi();

      setCourses(data.courses || []);
    } catch (error) {
      console.error("Failed to load courses:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  // Delete course
  const handleDelete = async (id) => {
    const course = courses.find((c) => c._id === id);

    const confirmed = window.confirm(
      `Delete "${course?.title}"? This will permanently remove all its lectures, assignments, quizzes, and student enrollments. This cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(id);

    try {
      await deleteCourseApi(id);

      // Remove deleted course from UI
      setCourses((prevCourses) =>
        prevCourses.filter((course) => course._id !== id)
      );

      alert("Course deleted successfully.");
    } catch (err) {
      console.error("Delete course error:", err);

      alert(
        err.response?.data?.message || "Failed to delete course"
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="container py-4">
      <h2 className="mb-4">Manage Courses</h2>

      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Title</th>
              <th>Instructor</th>
              <th>Category</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {courses.map((c) => (
              <tr key={c._id}>
                {/* Course Title */}
                <td>{c.title}</td>

                {/* Instructor */}
                <td>{c.instructorId?.name || "N/A"}</td>

                {/* Category */}
                <td className="text-capitalize">
                  {c.category}
                </td>

                {/* Status */}
                <td>
                  <span
                    className={`badge ${
                      c.published
                        ? "bg-success"
                        : "bg-secondary"
                    }`}
                  >
                    {c.published ? "Published" : "Draft"}
                  </span>
                </td>

                {/* Actions */}
                <td>
                  {/* View Button */}
                  <Link
                    to={`/courses/${c._id}`}
                    className="btn btn-sm btn-outline-secondary me-2"
                  >
                    View
                  </Link>

                  {/* Delete Button */}
                  <button
                    className="btn btn-sm btn-outline-danger"
                    disabled={deletingId === c._id}
                    onClick={() => handleDelete(c._id)}
                  >
                    {deletingId === c._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </td>
              </tr>
            ))}

            {courses.length === 0 && (
              <tr>
                <td
                  colSpan="5"
                  className="text-secondary text-center"
                >
                  No courses found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageCourses;