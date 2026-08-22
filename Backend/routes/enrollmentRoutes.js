const express = require("express");
const router = express.Router();
const {
  enrollInCourse,
  getStudentEnrollments,
  getCourseEnrollments,
  updateProgress,
} = require("../controllers/enrollmentController");
const { verifyToken } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.post("/", verifyToken, authorizeRoles("student"), enrollInCourse);
router.get("/student", verifyToken, authorizeRoles("student"), getStudentEnrollments);
router.get(
  "/course/:courseId",
  verifyToken,
  authorizeRoles("instructor", "admin"),
  getCourseEnrollments
);
router.put("/progress", verifyToken, authorizeRoles("student"), updateProgress);

module.exports = router;