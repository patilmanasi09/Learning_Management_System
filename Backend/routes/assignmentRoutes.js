const express = require("express");
const router = express.Router();
const {
  createAssignment,
  getAssignmentsByCourse,
  submitAssignment,
  getStudentSubmissions,
  getSubmissionsForAssignment,
  evaluateSubmission,
} = require("../controllers/assignmentController");
const { verifyToken } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.post("/", verifyToken, authorizeRoles("instructor", "admin"), createAssignment);
router.get("/:courseId", verifyToken, getAssignmentsByCourse);

router.post(
  "/submissions",
  verifyToken,
  authorizeRoles("student"),
  upload.single("assignmentFile"),
  submitAssignment
);
router.get("/submissions/student", verifyToken, authorizeRoles("student"), getStudentSubmissions);
router.get(
  "/submissions/assignment/:assignmentId",
  verifyToken,
  authorizeRoles("instructor", "admin"),
  getSubmissionsForAssignment
);
router.put(
  "/submissions/:id/evaluate",
  verifyToken,
  authorizeRoles("instructor", "admin"),
  evaluateSubmission
);

module.exports = router;