import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getQuizByIdApi, submitQuizApi } from "../../api/quizApi";
import Loader from "../../components/common/Loader";

const TakeQuiz = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const submittedRef = useRef(false);

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        const { data } = await getQuizByIdApi(quizId);
        setQuiz(data.quiz);
        setAnswers(new Array(data.quiz.questions.length).fill(null));
        setTimeLeft(data.quiz.timeLimit * 60);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load quiz");
      } finally {
        setLoading(false);
      }
    };
    loadQuiz();
  }, [quizId]);

  // ...rest of the component stays exactly the same (handleSubmit, timer effect, render)
  const handleSubmit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const finalAnswers = answers.map((a) => (a === null ? -1 : a));
      const { data } = await submitQuizApi({ quizId, answers: finalAnswers });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit quiz");
    } finally {
      setSubmitting(false);
    }
  }, [answers, quizId]);

  useEffect(() => {
    if (timeLeft === null || result) return;
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, result, handleSubmit]);

  const selectAnswer = (qIdx, oIdx) => {
    const updated = [...answers];
    updated[qIdx] = oIdx;
    setAnswers(updated);
  };

  if (loading) return <Loader fullScreen />;
  if (error && !quiz) return <div className="container py-5"><div className="alert alert-danger">{error}</div></div>;

  if (result) {
    return (
      <div className="container py-5 text-center" style={{ maxWidth: "500px" }}>
        <h2 className="mb-3">Quiz Submitted!</h2>
        <div className="display-4 text-primary mb-2">
          {result.attempt.score} / {result.totalMarks}
        </div>
        <p className="text-secondary mb-4">{result.percentage}% score</p>
        <button className="btn btn-primary" onClick={() => navigate(-1)}>Back to Course</button>
      </div>
    );
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="container py-4" style={{ maxWidth: "700px" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>{quiz.title}</h4>
        <span className={`badge ${timeLeft < 60 ? "bg-danger" : "bg-primary"} fs-6`}>
          <i className="bi bi-clock me-1"></i>
          {minutes}:{seconds.toString().padStart(2, "0")}
        </span>
      </div>

      {quiz.questions.map((q, qIdx) => (
        <div key={q._id || qIdx} className="card mb-3">
          <div className="card-body">
            <p className="fw-semibold">{qIdx + 1}. {q.questionText}</p>
            {q.options.map((opt, oIdx) => (
              <div key={oIdx} className="form-check mb-2">
                <input
                  type="radio"
                  className="form-check-input"
                  name={`q-${qIdx}`}
                  checked={answers[qIdx] === oIdx}
                  onChange={() => selectAnswer(qIdx, oIdx)}
                />
                <label className="form-check-label">{opt}</label>
              </div>
            ))}
          </div>
        </div>
      ))}

      <button className="btn btn-success w-100" onClick={handleSubmit} disabled={submitting}>
        {submitting ? "Submitting..." : "Submit Quiz"}
      </button>
    </div>
  );
};

export default TakeQuiz;