import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getAssignmentsApi, submitAssignmentApi, getMySubmissionsApi } from "../../api/assignmentApi";
import Loader from "../../components/common/Loader";

const AssignmentList = () => {
  const { courseId } = useParams();
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState(null);
  const [error, setError] = useState("");

  const loadData = async () => {
    const [{ data: aData }, { data: sData }] = await Promise.all([
      getAssignmentsApi(courseId),
      getMySubmissionsApi(),
    ]);
    setAssignments(aData.assignments);
    setSubmissions(sData.submissions);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const getSubmission = (assignmentId) =>
    submissions.find((s) => s.assignmentId?._id === assignmentId || s.assignmentId === assignmentId);

  const handleFileUpload = async (assignmentId, file) => {
    if (!file) return;
    setUploadingId(assignmentId);
    setError("");
    try {
      const fd = new FormData();
      fd.append("assignmentId", assignmentId);
      fd.append("assignmentFile", file);
      await submitAssignmentApi(fd);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Submission failed");
    } finally {
      setUploadingId(null);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="container py-4">
      <h2 className="mb-4">Assignments</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row">
        {assignments.map((a) => {
          const submission = getSubmission(a._id);
          const isPastDue = new Date() > new Date(a.dueDate);

          return (
            <div key={a._id} className="col-md-6 mb-4">
              <div className="card h-100">
                <div className="card-body">
                  <h6 className="card-title">{a.title}</h6>
                  <p className="card-text text-secondary small">{a.description}</p>
                  <p className="small">
                    Due: {new Date(a.dueDate).toLocaleDateString()} {isPastDue && <span className="text-danger">(Past Due)</span>}
                  </p>
                  <p className="small">Total Marks: {a.totalMarks}</p>

                  {submission ? (
                    <div className="alert alert-success py-2 small mb-2">
                      Submitted {submission.status === "evaluated"
                        ? `— Score: ${submission.marks}/${a.totalMarks}`
                        : "— Awaiting evaluation"}
                      {submission.feedback && <div className="mt-1">Feedback: {submission.feedback}</div>}
                    </div>
                  ) : null}

                  <input
                    type="file"
                    className="form-control form-control-sm"
                    disabled={uploadingId === a._id}
                    onChange={(e) => handleFileUpload(a._id, e.target.files[0])}
                  />
                  {uploadingId === a._id && <div className="small text-secondary mt-1">Uploading...</div>}
                </div>
              </div>
            </div>
          );
        })}
        {assignments.length === 0 && <p className="text-secondary">No assignments for this course yet.</p>}
      </div>
    </div>
  );
};

export default AssignmentList;