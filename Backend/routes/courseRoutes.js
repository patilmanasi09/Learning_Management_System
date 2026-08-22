const express = require("express");
const router = express.Router();
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require("../controllers/courseController");
const { verifyToken } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Public + optionally-authenticated route (no verifyToken enforced, but we still
// want req.user if a token is present — see note below)
router.get("/", getCourses);
router.get("/:id", getCourseById);

// Protected: instructor-only
router.post(
  "/",
  verifyToken,
  authorizeRoles("instructor"),
  upload.single("thumbnail"),
  createCourse
);
router.put(
  "/:id",
  verifyToken,
  authorizeRoles("instructor", "admin"),
  upload.single("thumbnail"),
  updateCourse
);
router.delete("/:id", verifyToken, authorizeRoles("instructor", "admin"), deleteCourse);

module.exports = router;