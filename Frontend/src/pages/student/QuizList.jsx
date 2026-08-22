import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getQuizzesApi } from "../../api/quizApi";
import Loader from "../../components/common/Loader";

const QuizList = () => {
  const { courseId } = useParams();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getQuizzesApi(courseId).then(({ data }) => {
      setQuizzes(data.quizzes);
      setLoading(false);
    });
  }, [courseId]);

  if (loading) return <Loader fullScreen />;

  return (
    <div className="container py-4">
      <h2 className="mb-4">Quizzes</h2>
      <div className="row">
        {quizzes.map((q) => (
          <div key={q._id} className="col-md-6 mb-4">
            <div className="card h-100">
              <div className="card-body">
                <h6>{q.title}</h6>
                <p className="small text-secondary">
                  {q.questions.length} questions • {q.totalMarks} marks • {q.timeLimit} min
                </p>
                <Link to={`/student/quizzes/${q._id}/attempt`} className="btn btn-primary btn-sm">
                  Attempt Quiz
                </Link>
              </div>
            </div>
          </div>
        ))}
        {quizzes.length === 0 && <p className="text-secondary">No quizzes for this course yet.</p>}
      </div>
    </div>
  );
};

export default QuizList;