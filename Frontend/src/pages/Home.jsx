import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const dashboardPath = user ? `/${user.role}/dashboard` : "/register";

  return (
    <div>
      {/* Hero Section */}
      <section
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
        }}
      >
        <div className="container py-5">
          <div className="row align-items-center py-5">
            <div className="col-lg-6">
              <span className="badge bg-white text-primary mb-3 px-3 py-2 fw-normal">
                <i className="bi bi-stars me-1"></i> Learn Anything, Anytime
              </span>
              <h1 className="display-4 fw-bold mb-3">
                Learn New Skills.<br />Teach What You Know.
              </h1>
              <p className="lead mb-4 opacity-90">
                A complete online learning platform with video lectures, quizzes,
                assignments, and real-time progress tracking — built for students
                and instructors alike.
              </p>
              <div className="d-flex flex-wrap gap-3">
                {isAuthenticated ? (
                  <Link to={dashboardPath} className="btn btn-light btn-lg text-primary fw-semibold">
                    Go to Dashboard <i className="bi bi-arrow-right ms-1"></i>
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="btn btn-light btn-lg text-primary fw-semibold">
                      Get Started Free
                    </Link>
                    <Link to="/courses" className="btn btn-outline-light btn-lg">
                      Browse Courses
                    </Link>
                  </>
                )}
              </div>
            </div>
            <div className="col-lg-6 d-none d-lg-block text-center">
              <i className="bi bi-mortarboard-fill" style={{ fontSize: "16rem", opacity: 0.15 }}></i>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="bg-white border-bottom">
        <div className="container py-4">
          <div className="row text-center g-4">
            <div className="col-6 col-md-3">
              <div className="fs-2 fw-bold text-primary">500+</div>
              <div className="text-secondary small">Courses</div>
            </div>
            <div className="col-6 col-md-3">
              <div className="fs-2 fw-bold text-primary">10k+</div>
              <div className="text-secondary small">Students</div>
            </div>
            <div className="col-6 col-md-3">
              <div className="fs-2 fw-bold text-primary">300+</div>
              <div className="text-secondary small">Instructors</div>
            </div>
            <div className="col-6 col-md-3">
              <div className="fs-2 fw-bold text-primary">98%</div>
              <div className="text-secondary small">Satisfaction</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-5">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Everything You Need to Learn & Teach</h2>
            <p className="text-secondary">One platform, built for the entire learning journey.</p>
          </div>

          <div className="row g-4">
            {[
              {
                icon: "bi-camera-video-fill",
                color: "primary",
                title: "Video & PDF Lectures",
                desc: "Learn at your own pace with structured video lessons and downloadable notes.",
              },
              {
                icon: "bi-graph-up-arrow",
                color: "success",
                title: "Progress Tracking",
                desc: "Automatically tracked completion percentage as you move through each course.",
              },
              {
                icon: "bi-patch-question-fill",
                color: "warning",
                title: "Auto-Graded Quizzes",
                desc: "Timed multiple-choice quizzes with instant, accurate scoring — no waiting.",
              },
              {
                icon: "bi-file-earmark-text-fill",
                color: "info",
                title: "Assignments & Feedback",
                desc: "Submit work directly to instructors and get marks with personalized feedback.",
              },
              {
                icon: "bi-person-video3",
                color: "danger",
                title: "Built for Instructors",
                desc: "Create courses, upload content, and manage students from one dashboard.",
              },
              {
                icon: "bi-shield-lock-fill",
                color: "secondary",
                title: "Secure by Design",
                desc: "JWT authentication and role-based access keep every account and course protected.",
              },
            ].map((f) => (
              <div className="col-md-6 col-lg-4" key={f.title}>
                <div className="card h-100 border-0 shadow-sm">
                  <div className="card-body p-4">
                    <div
                      className={`bg-${f.color} bg-opacity-10 text-${f.color} rounded-circle d-inline-flex align-items-center justify-content-center mb-3`}
                      style={{ width: "56px", height: "56px" }}
                    >
                      <i className={`bi ${f.icon} fs-4`}></i>
                    </div>
                    <h5 className="fw-semibold">{f.title}</h5>
                    <p className="text-secondary mb-0 small">{f.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Breakdown */}
      <section className="py-5 bg-white border-top">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Made For Everyone</h2>
            <p className="text-secondary">Whether you're here to learn, teach, or manage — we've got you covered.</p>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="card h-100 text-center p-4 border-0" style={{ backgroundColor: "#eef2ff" }}>
                <i className="bi bi-mortarboard-fill text-primary fs-1 mb-3"></i>
                <h5 className="fw-semibold">Students</h5>
                <p className="text-secondary small mb-0">
                  Browse courses, enroll, watch lectures, submit assignments, and take quizzes —
                  all while tracking your progress in one place.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 text-center p-4 border-0" style={{ backgroundColor: "#ecfdf5" }}>
                <i className="bi bi-person-workspace text-success fs-1 mb-3"></i>
                <h5 className="fw-semibold">Instructors</h5>
                <p className="text-secondary small mb-0">
                  Create and publish courses, upload video/PDF content, build quizzes,
                  and grade student submissions with ease.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 text-center p-4 border-0" style={{ backgroundColor: "#fff7ed" }}>
                <i className="bi bi-speedometer2 text-warning fs-1 mb-3"></i>
                <h5 className="fw-semibold">Admins</h5>
                <p className="text-secondary small mb-0">
                  Oversee the entire platform — manage users, monitor course activity,
                  and view enrollment analytics at a glance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section
          className="text-white text-center py-5"
          style={{ background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)" }}
        >
          <div className="container py-4">
            <h2 className="fw-bold mb-3">Ready to Start Learning?</h2>
            <p className="lead mb-4 opacity-90">
              Join thousands of students and instructors building skills every day.
            </p>
            <Link to="/register" className="btn btn-light btn-lg text-primary fw-semibold">
              Create Your Free Account
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;