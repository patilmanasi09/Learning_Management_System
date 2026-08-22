import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getSubmissionsForAssignmentApi, evaluateSubmissionApi } from "../../api/assignmentApi";
import Loader from "../../components/common/Loader";

const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL;

const GradeAssignment = () => {
  const { assignmentId } = useParams();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [gradeForm, setGradeForm] = useState({}); // { [submissionId]: { marks, feedback } }
  const [savingId, setSavingId] = useState(null);

  const loadData = async () => {
    try {
      const { data } = await getSubmissionsForAssignmentApi(assignmentId);
      setSubmissions(data.submissions);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load submissions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentId]);

  const updateForm = (id, field, value) => {
    setGradeForm((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  };

  const handleEvaluate = async (submission) => {
    const form = gradeForm[submission._id] || {};
    const marks = form.marks ?? submission.marks ?? 0;
    setSavingId(submission._id);
    setError("");
    try {
      await evaluateSubmissionApi(submission._id, {
        marks: Number(marks),
        feedback: form.feedback ?? submission.feedback ?? "",
      });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save grade");
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="container py-4">
      <h2 className="mb-4">Grade Submissions</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Student</th>
              <th>File</th>
              <th>Status</th>
              <th style={{ width: "120px" }}>Marks</th>
              <th style={{ width: "220px" }}>Feedback</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((s) => (
              <tr key={s._id}>
                <td>
                  <div className="fw-semibold">{s.studentId?.name}</div>
                  <div className="small text-secondary">{s.studentId?.email}</div>
                </td>
                <td>
                  <a href={`${UPLOADS_URL}${s.fileUrl}`} target="_blank" rel="noopener noreferrer">
                    <i className="bi bi-file-earmark-arrow-down"></i> View
                  </a>
                </td>
                <td>
                  <span className={`badge ${s.status === "evaluated" ? "bg-success" : "bg-warning text-dark"}`}>
                    {s.status}
                  </span>
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    defaultValue={s.marks ?? ""}
                    onChange={(e) => updateForm(s._id, "marks", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    className="form-control form-control-sm"
                    defaultValue={s.feedback ?? ""}
                    onChange={(e) => updateForm(s._id, "feedback", e.target.value)}
                  />
                </td>
                <td>
                  <button
                    className="btn btn-sm btn-primary"
                    disabled={savingId === s._id}
                    onClick={() => handleEvaluate(s)}
                  >
                    {savingId === s._id ? "Saving..." : "Save"}
                  </button>
                </td>
              </tr>
            ))}
            {submissions.length === 0 && (
              <tr><td colSpan="6" className="text-secondary">No submissions yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GradeAssignment;