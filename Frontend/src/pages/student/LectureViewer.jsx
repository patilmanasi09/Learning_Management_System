import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getLecturesApi } from "../../api/lectureApi";
import { updateProgressApi } from "../../api/enrollmentApi";
import Loader from "../../components/common/Loader";

const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL;

const LectureViewer = () => {
  const { courseId, lectureId } = useParams();
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [marked, setMarked] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await getLecturesApi(courseId);
      setLectures(data.lectures);
      setLoading(false);
    };

    load();
  }, [courseId]);

  const currentLecture = lectures.find((l) => l._id === lectureId);
  const currentIndex = lectures.findIndex((l) => l._id === lectureId);
  const nextLecture = lectures[currentIndex + 1];

  const handleMarkComplete = async () => {
    setMarking(true);

    try {
      await updateProgressApi({ courseId, lectureId });
      setMarked(true);
    } catch (err) {
      console.error(err);
    } finally {
      setMarking(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  if (!currentLecture) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          Lecture not found or locked
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <Link
        to={`/student/courses/${courseId}`}
        className="btn btn-sm btn-outline-secondary mb-3"
      >
        <i className="bi bi-arrow-left me-1"></i>
        Back to Course
      </Link>

      <h4>{currentLecture.title}</h4>

      {currentLecture.videoUrl && (
        <div className="ratio ratio-16x9 mb-3 bg-dark rounded">
          <video
            controls
            src={`${UPLOADS_URL}${currentLecture.videoUrl}`}
          />
        </div>
      )}

      {currentLecture.pdfUrl && (
        <div className="mb-3">
          <a
            href={`${UPLOADS_URL}${currentLecture.pdfUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline-primary"
          >
            <i className="bi bi-file-earmark-pdf-fill me-1"></i>
            Open PDF Notes
          </a>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mt-4">
        <button
          className="btn btn-success"
          onClick={handleMarkComplete}
          disabled={marking || marked}
        >
          {marked ? (
            <>
              <i className="bi bi-check-circle me-1"></i>
              Completed
            </>
          ) : marking ? (
            "Saving..."
          ) : (
            "Mark as Complete"
          )}
        </button>

        {nextLecture && (
          <Link
            to={`/student/courses/${courseId}/lecture/${nextLecture._id}`}
            className="btn btn-outline-primary"
          >
            Next Lecture
            <i className="bi bi-arrow-right ms-1"></i>
          </Link>
        )}
      </div>
    </div>
  );
};

export default LectureViewer;