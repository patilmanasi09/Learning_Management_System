import { useEffect, useState } from "react";
import { getCoursesApi } from "../api/courseApi";
import Loader from "../components/common/Loader";
import CourseCard from "../components/common/CourseCard";

const CATEGORIES = ["All", "Web Development", "Data Science", "Design", "Business", "Other"];

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category !== "All") params.category = category;
      const { data } = await getCoursesApi(params);
      setCourses(data.courses);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(fetchCourses, 300); // debounce search
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category]);

  return (
    <div className="container py-4">
      <h2 className="mb-4">Browse Courses</h2>

      <div className="row mb-4 g-2">
        <div className="col-md-8">
          <input
            type="text"
            className="form-control"
            placeholder="Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? (
        <Loader />
      ) : (
        <div className="row">
          {courses.map((course) => (
            <CourseCard key={course._id} course={course} />
          ))}
          {courses.length === 0 && <p className="text-secondary">No courses found.</p>}
        </div>
      )}
    </div>
  );
};

export default CourseList;