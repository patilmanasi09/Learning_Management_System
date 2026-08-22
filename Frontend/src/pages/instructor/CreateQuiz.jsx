import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createQuizApi } from "../../api/quizApi";

const emptyQuestion = () => ({ questionText: "", options: ["", ""], correctOptionIndex: 0, marks: 1 });

const CreateQuiz = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [timeLimit, setTimeLimit] = useState(10);
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const updateQuestion = (idx, field, value) => {
    const updated = [...questions];
    updated[idx][field] = value;
    setQuestions(updated);
  };

  const updateOption = (qIdx, oIdx, value) => {
    const updated = [...questions];
    updated[qIdx].options[oIdx] = value;
    setQuestions(updated);
  };

  const addOption = (qIdx) => {
    const updated = [...questions];
    updated[qIdx].options.push("");
    setQuestions(updated);
  };

  const addQuestion = () => setQuestions([...questions, emptyQuestion()]);
  const removeQuestion = (idx) => setQuestions(questions.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) return setError("Quiz title is required");
    for (const q of questions) {
      if (!q.questionText.trim() || q.options.some((o) => !o.trim())) {
        return setError("All questions and options must be filled in");
      }
    }

    setSubmitting(true);
    try {
      await createQuizApi({ courseId, title, questions, timeLimit });
      navigate(`/instructor/courses/${courseId}`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create quiz");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: "700px" }}>
      <h2 className="mb-4">Create Quiz</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Quiz Title</label>
          <input className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div className="mb-4">
          <label className="form-label">Time Limit (minutes)</label>
          <input
            type="number"
            min="1"
            className="form-control"
            style={{ maxWidth: "150px" }}
            value={timeLimit}
            onChange={(e) => setTimeLimit(e.target.value)}
          />
        </div>

        {questions.map((q, qIdx) => (
          <div key={qIdx} className="card mb-3">
            <div className="card-body">
              <div className="d-flex justify-content-between mb-2">
                <label className="form-label fw-semibold">Question {qIdx + 1}</label>
                {questions.length > 1 && (
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeQuestion(qIdx)}>
                    <i className="bi bi-trash"></i>
                  </button>
                )}
              </div>
              <input
                className="form-control mb-3"
                placeholder="Question text"
                value={q.questionText}
                onChange={(e) => updateQuestion(qIdx, "questionText", e.target.value)}
              />

              {q.options.map((opt, oIdx) => (
                <div key={oIdx} className="input-group mb-2">
                  <span className="input-group-text">
                    <input
                      type="radio"
                      name={`correct-${qIdx}`}
                      checked={q.correctOptionIndex === oIdx}
                      onChange={() => updateQuestion(qIdx, "correctOptionIndex", oIdx)}
                    />
                  </span>
                  <input
                    className="form-control"
                    placeholder={`Option ${oIdx + 1}`}
                    value={opt}
                    onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                  />
                </div>
              ))}
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => addOption(qIdx)}>
                + Add Option
              </button>

              <div className="mt-2" style={{ maxWidth: "150px" }}>
                <label className="form-label small">Marks for this question</label>
                <input
                  type="number"
                  min="1"
                  className="form-control form-control-sm"
                  value={q.marks}
                  onChange={(e) => updateQuestion(qIdx, "marks", Number(e.target.value))}
                />
              </div>
            </div>
          </div>
        ))}

        <button type="button" className="btn btn-outline-primary mb-4" onClick={addQuestion}>
          + Add Question
        </button>

        <div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Creating..." : "Create Quiz"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateQuiz;