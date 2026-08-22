const express = require("express");
const router = express.Router();
const {
  createLecture,
  getLecturesByCourse,
  updateLecture,
  deleteLecture,
} = require("../controllers/lectureController");
const { verifyToken, softVerifyToken } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");

const lectureUpload = upload.fields([
  { name: "video", maxCount: 1 },
  { name: "pdf", maxCount: 1 },
]);

router.post("/", verifyToken, authorizeRoles("instructor", "admin"), lectureUpload, createLecture);
router.get("/:courseId", softVerifyToken, getLecturesByCourse);
router.put("/:id", verifyToken, authorizeRoles("instructor", "admin"), lectureUpload, updateLecture);
router.delete("/:id", verifyToken, authorizeRoles("instructor", "admin"), deleteLecture);

module.exports = router;