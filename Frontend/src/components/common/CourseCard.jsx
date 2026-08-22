import { Link } from "react-router-dom";

const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL;

const CourseCard = ({ course, linkTo }) => {
  return (
    <div className="col-md-4 col-sm-6 mb-4">
      <div className="card h-100">
        <img
          src={course.thumbnail ? `${UPLOADS_URL}${course.thumbnail}` : "https://placehold.co/400x220?text=Course"}
          className="card-img-top"
          alt={course.title}
          style={{ height: "160px", objectFit: "cover" }}
        />
        <div className="card-body d-flex flex-column">
          <span className="badge bg-light text-dark mb-2 align-self-start text-capitalize">
            {course.category}
          </span>
          <h6 className="card-title">{course.title}</h6>
          <p className="card-text text-secondary small flex-grow-1">
            {course.description?.slice(0, 80)}
            {course.description?.length > 80 ? "..." : ""}
          </p>
          <div className="d-flex justify-content-between align-items-center mt-2">
            <span className="fw-bold text-primary">
              {course.price > 0 ? `$${course.price}` : "Free"}
            </span>
            <Link to={linkTo || `/courses/${course._id}`} className="btn btn-sm btn-outline-primary">
              View
            </Link>
          </div>
          {course.instructorId?.name && (
            <div className="small text-secondary mt-2">
              <i className="bi bi-person me-1"></i>{course.instructorId.name}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
