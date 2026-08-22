import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCourseByIdApi, updateCourseApi } from "../../api/courseApi";
import { getLecturesApi, createLectureApi, deleteLectureApi } from "../../api/lectureApi";
import { getAssignmentsApi } from "../../api/assignmentApi";
import { getQuizzesApi } from "../../api/quizApi";
import { getCourseEnrollmentsApi } from "../../api/enrollmentApi";
import Loader from "../../components/common/Loader";

const TABS = ["Lectures", "Assignments", "Quizzes", "Students"];

const ManageCourse = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("Lectures");
  const [course, setCourse] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lectureForm, setLectureForm] = useState({ title: "", video: null, pdf: null });
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState("");

  const loadData = async () => {
    try {
      const [
        { data: courseData },
        { data: lectureData },
        { data: assignmentData },
        { data: quizData },
        { data: enrollmentData },
      ] = await Promise.all([
        getCourseByIdApi(id),
        getLecturesApi(id),
        getAssignmentsApi(id),
        getQuizzesApi(id),
        getCourseEnrollmentsApi(id),
      ]);
      setCourse(courseData.course);
      setLectures(lectureData.lectures);
      setAssignments(assignmentData.assignments);
      setQuizzes(quizData.quizzes);
      setEnrollments(enrollmentData.enrollments);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to load course");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const togglePublish = async () => {
    const fd = new FormData();
    fd.append("published", !course.published);
    const { data } = await updateCourseApi(id, fd);
    setCourse(data.course);
  };

  const handleLectureSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!lectureForm.title) return setFormError("Lecture title is required");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("courseId", id);
      fd.append("title", lectureForm.title);
      fd.append("order", lectures.length);
      if (lectureForm.video) fd.append("video", lectureForm.video);
      if (lectureForm.pdf) fd.append("pdf", lectureForm.pdf);
      await createLectureApi(fd);
      setLectureForm({ title: "", video: null, pdf: null });
      document.getElementById("lectureForm").reset();
      loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to upload lecture");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteLecture = async (lectureId) => {
    if (!window.confirm("Delete this lecture?")) return;
    await deleteLectureApi(lectureId);
    loadData();
  };

  if (loading) return <Loader fullScreen />;
  if (!course) return <div className="container py-5"><div className="alert alert-danger">Course not found</div></div>;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div>
          <h2 className="mb-1">{course.title}</h2>
          <span className={`badge ${course.published ? "bg-success" : "bg-secondary"}`}>
            {course.published ? "Published" : "Draft"}
          </span>
        </div>
        <button className="btn btn-outline-primary" onClick={togglePublish}>
          {course.published ? "Unpublish" : "Publish"}
        </button>
      </div>

      {formError && <div className="alert alert-danger">{formError}</div>}

      <ul className="nav nav-tabs mb-4">
        {TABS.map((tab) => (
          <li className="nav-item" key={tab}>
            <button
              className={`nav-link ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
              {tab === "Students" && ` (${enrollments.length})`}
            </button>
          </li>
        ))}
      </ul>

      {activeTab === "Lectures" && (
        <div className="row">
          <div className="col-lg-7">
            <div className="card mb-4">
              <div className="card-header fw-semibold">Lectures</div>
              <ul className="list-group list-group-flush">
                {lectures.map((l, idx) => (
                  <li key={l._id} className="list-group-item d-flex justify-content-between align-items-center">
                    <div>
                      <span className="fw-semibold">{idx + 1}. {l.title}</span>
                      <div className="small text-secondary">
                        {l.videoUrl && <span className="me-2"><i className="bi bi-camera-video-fill"></i> Video</span>}
                        {l.pdfUrl && <span><i className="bi bi-file-earmark-pdf-fill"></i> PDF</span>}
                      </div>
                    </div>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteLecture(l._id)}>
                      <i className="bi bi-trash"></i>
                    </button>
                  </li>
                ))}
                {lectures.length === 0 && <li className="list-group-item text-secondary">No lectures added yet.</li>}
              </ul>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card">
              <div className="card-header fw-semibold">Add Lecture</div>
              <div className="card-body">
                <form id="lectureForm" onSubmit={handleLectureSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Lecture Title</label>
                    <input
                      className="form-control"
                      value={lectureForm.title}
                      onChange={(e) => setLectureForm({ ...lectureForm, title: e.target.value })}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Video File</label>
                    <input
                      type="file"
                      accept="video/*"
                      className="form-control"
                      onChange={(e) => setLectureForm({ ...lectureForm, video: e.target.files[0] })}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">PDF Notes</label>
                    <input
                      type="file"
                      accept="application/pdf"
                      className="form-control"
                      onChange={(e) => setLectureForm({ ...lectureForm, pdf: e.target.files[0] })}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary w-100" disabled={uploading}>
                    {uploading ? "Uploading..." : "Add Lecture"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "Assignments" && (
        <div>
          <div className="d-flex justify-content-end mb-3">
            <Link to={`/instructor/courses/${id}/assignments/create`} className="btn btn-primary btn-sm">
              <i className="bi bi-plus-lg me-1"></i> New Assignment
            </Link>
          </div>
          <div className="card">
            <ul className="list-group list-group-flush">
              {assignments.map((a) => (
                <li key={a._id} className="list-group-item d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-semibold">{a.title}</div>
                    <div className="small text-secondary">
                      Due {new Date(a.dueDate).toLocaleDateString()} • {a.totalMarks} marks
                    </div>
                  </div>
                  <Link to={`/instructor/assignments/${a._id}/grade`} className="btn btn-sm btn-outline-primary">
                    View Submissions
                  </Link>
                </li>
              ))}
              {assignments.length === 0 && (
                <li className="list-group-item text-secondary">No assignments created yet.</li>
              )}
            </ul>
          </div>
        </div>
      )}

      {activeTab === "Quizzes" && (
        <div>
          <div className="d-flex justify-content-end mb-3">
            <Link to={`/instructor/courses/${id}/quizzes/create`} className="btn btn-primary btn-sm">
              <i className="bi bi-plus-lg me-1"></i> New Quiz
            </Link>
          </div>
          <div className="card">
            <ul className="list-group list-group-flush">
              {quizzes.map((q) => (
                <li key={q._id} className="list-group-item">
                  <div className="fw-semibold">{q.title}</div>
                  <div className="small text-secondary">
                    {q.questions.length} questions • {q.totalMarks} marks • {q.timeLimit} min
                  </div>
                </li>
              ))}
              {quizzes.length === 0 && (
                <li className="list-group-item text-secondary">No quizzes created yet.</li>
              )}
            </ul>
          </div>
        </div>
      )}

      {activeTab === "Students" && (
        <div className="card">
          <ul className="list-group list-group-flush">
            {enrollments.map((e) => (
              <li key={e._id} className="list-group-item d-flex justify-content-between align-items-center">
                <div>
                  <div className="fw-semibold">{e.studentId?.name}</div>
                  <div className="small text-secondary">{e.studentId?.email}</div>
                </div>
                <div className="text-end">
                  <div className="progress mb-1" style={{ width: "120px", height: "6px" }}>
                    <div className="progress-bar" style={{ width: `${e.progress}%` }}></div>
                  </div>
                  <span className="small text-secondary">{e.progress}%</span>
                </div>
              </li>
            ))}
            {enrollments.length === 0 && (
              <li className="list-group-item text-secondary">No students enrolled yet.</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ManageCourse;