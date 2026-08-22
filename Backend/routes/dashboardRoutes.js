const express = require("express");
const router = express.Router();
const {
  getAdminDashboard,
  getInstructorDashboard,
  getStudentDashboard,
} = require("../controllers/dashboardController");
const { verifyToken } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.get("/admin", verifyToken, authorizeRoles("admin"), getAdminDashboard);
router.get("/instructor", verifyToken, authorizeRoles("instructor"), getInstructorDashboard);
router.get("/student", verifyToken, authorizeRoles("student"), getStudentDashboard);

module.exports = router;