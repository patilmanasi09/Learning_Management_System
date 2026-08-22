import { Routes, Route } from "react-router-dom";
import Layout from "../components/common/Layout";
import ProtectedRoute from "../components/common/ProtectedRoute";

import Home from "../pages/Home"; 
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";

import AdminDashboard from "../pages/admin/AdminDashboard";
import ManageUsers from "../pages/admin/ManageUsers";
import ManageCourses from "../pages/admin/ManageCourses";
import InstructorDashboard from "../pages/instructor/InstructorDashboard";
import StudentDashboard from "../pages/student/StudentDashboard";

import CourseList from "../pages/CourseList";
import CreateCourse from "../pages/instructor/CreateCourse";
import ManageCourse from "../pages/instructor/ManageCourse";
import CreateQuiz from "../pages/instructor/CreateQuiz";
import CourseDetail from "../pages/student/CourseDetail";
import LectureViewer from "../pages/student/LectureViewer";
import AssignmentList from "../pages/student/AssignmentList";
import QuizList from "../pages/student/QuizList";
import TakeQuiz from "../pages/student/TakeQuiz";
import GradeAssignment from "../pages/instructor/GradeAssignment";
import CreateAssignment from "../pages/instructor/CreateAssignment";

// const Home = () => <div className="container py-5"><h2>Home Page</h2></div>;
const NotFound = () => <div className="container py-5"><h2>404 - Page Not Found</h2></div>;

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<ManageUsers />} />
<Route path="/admin/courses" element={<ManageCourses />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["instructor"]} />}>
          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

    <Route path="/courses" element={<CourseList />} />
<Route path="/courses/:id" element={<CourseDetail />} /> {/* public preview, reuse student view */}

<Route element={<ProtectedRoute allowedRoles={["instructor"]} />}>
  <Route path="/instructor/courses/create" element={<CreateCourse />} />
  <Route path="/instructor/courses/:id" element={<ManageCourse />} />
  <Route path="/instructor/courses/:courseId/quizzes/create" element={<CreateQuiz />} />
  <Route path="/instructor/assignments/:assignmentId/grade" element={<GradeAssignment />} />
  <Route path="/instructor/courses/:courseId/assignments/create" element={<CreateAssignment />} />
</Route>

<Route element={<ProtectedRoute allowedRoles={["student"]} />}>
  <Route path="/student/courses/:id" element={<CourseDetail />} />
  <Route path="/student/courses/:courseId/lecture/:lectureId" element={<LectureViewer />} />
  <Route path="/student/courses/:courseId/assignments" element={<AssignmentList />} />
  <Route path="/student/courses/:courseId/quizzes" element={<QuizList />} />
  <Route path="/student/quizzes/:quizId/attempt" element={<TakeQuiz />} />
</Route>      
    </Routes>
  );
};

export default AppRoutes;