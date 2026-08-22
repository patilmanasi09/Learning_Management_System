const express = require("express");
const router = express.Router();
const {
  createQuiz,
  getQuizzesByCourse,
  getQuizById,
  submitQuiz,
  getQuizResults
} = require("../controllers/quizController");
const { verifyToken, softVerifyToken } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.post("/", verifyToken, authorizeRoles("instructor", "admin"), createQuiz);
router.get("/single/:quizId", verifyToken, getQuizById);
router.get("/:courseId", softVerifyToken, getQuizzesByCourse);
router.post("/submit", verifyToken, authorizeRoles("student"), submitQuiz);
router.get("/result/:quizId", verifyToken, authorizeRoles("student"), getQuizResults);

module.exports = router;