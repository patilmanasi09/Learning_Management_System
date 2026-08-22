const Quiz = require("../models/Quiz");
const QuizAttempt = require("../models/QuizAttempt");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

const assertCourseOwnership = async (courseId, user) => {
  const course = await Course.findById(courseId);
  if (!course) {
    const err = new Error("Course not found");
    err.statusCode = 404;
    throw err;
  }
  if (user.role !== "admin" && course.instructorId.toString() !== user._id.toString()) {
    const err = new Error("Not authorized for this course");
    err.statusCode = 403;
    throw err;
  }
  return course;
};

// @route   POST /api/quizzes
// @access  Private (Instructor - owner only)
// Body: { courseId, title, questions: [{questionText, options[], correctOptionIndex, marks}], timeLimit }
const createQuiz = async (req, res, next) => {
  try {
    const { courseId, title, questions, timeLimit } = req.body;

    if (!courseId || !title || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ success: false, message: "courseId, title and at least one question are required" });
    }

    await assertCourseOwnership(courseId, req.user);

    // Validate each question has a valid correctOptionIndex within bounds
    for (const q of questions) {
      if (
        !q.questionText ||
        !Array.isArray(q.options) ||
        q.options.length < 2 ||
        q.correctOptionIndex === undefined ||
        q.correctOptionIndex < 0 ||
        q.correctOptionIndex >= q.options.length
      ) {
        return res.status(400).json({
          success: false,
          message: "Each question needs questionText, at least 2 options, and a valid correctOptionIndex",
        });
      }
    }

    const totalMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);

    const quiz = await Quiz.create({
      courseId,
      title,
      questions,
      totalMarks,
      timeLimit: timeLimit || 10,
    });

    res.status(201).json({ success: true, quiz });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/quizzes/:courseId
// @access  Private (enrolled student sees WITHOUT correct answers; instructor/admin sees full)
const getQuizzesByCourse = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({ courseId: req.params.courseId });

    const isPrivileged =
      req.user &&
      (req.user.role === "admin" ||
        (await Course.exists({ _id: req.params.courseId, instructorId: req.user._id })));

    if (isPrivileged) {
      return res.status(200).json({ success: true, quizzes });
    }

    // Strip correct answers for students so they can't cheat by reading the API response
    const safeQuizzes = quizzes.map((q) => ({
      _id: q._id,
      courseId: q.courseId,
      title: q.title,
      totalMarks: q.totalMarks,
      timeLimit: q.timeLimit,
      questions: q.questions.map((question) => ({
        _id: question._id,
        questionText: question.questionText,
        options: question.options,
        marks: question.marks,
        // correctOptionIndex intentionally omitted
      })),
    }));

    res.status(200).json({ success: true, quizzes: safeQuizzes });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/quizzes/submit
// @access  Private (Student - must be enrolled)
// Body: { quizId, answers: [optionIndex, optionIndex, ...] } -- order matches quiz.questions order
const submitQuiz = async (req, res, next) => {
  try {
    const { quizId, answers } = req.body;

    if (!quizId || !Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: "quizId and answers array are required" });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: "Quiz not found" });
    }

    const enrollment = await Enrollment.findOne({ studentId: req.user._id, courseId: quiz.courseId });
    if (!enrollment) {
      return res.status(403).json({ success: false, message: "You must be enrolled in this course to attempt the quiz" });
    }

    if (answers.length !== quiz.questions.length) {
      return res.status(400).json({
        success: false,
        message: `Expected ${quiz.questions.length} answers, got ${answers.length}`,
      });
    }

    // --- Auto-evaluation logic ---
    let score = 0;
    quiz.questions.forEach((question, index) => {
      if (answers[index] === question.correctOptionIndex) {
        score += question.marks;
      }
    });

    const attempt = await QuizAttempt.create({
      quizId,
      studentId: req.user._id,
      answers,
      score,
    });

    res.status(201).json({
      success: true,
      attempt,
      totalMarks: quiz.totalMarks,
      percentage: Math.round((score / quiz.totalMarks) * 100),
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/quizzes/result/:quizId
// @access  Private (Student - own attempts only)
const getQuizResults = async (req, res, next) => {
  try {
    const attempts = await QuizAttempt.find({
      quizId: req.params.quizId,
      studentId: req.user._id,
    }).sort({ attemptDate: -1 });

    res.status(200).json({ success: true, count: attempts.length, attempts });
  } catch (error) {
    next(error);
  }
};
// @route   GET /api/quizzes/single/:quizId
// @access  Private (enrolled student sees WITHOUT answers; instructor/admin sees full)
const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: "Quiz not found" });
    }

    const isPrivileged =
      req.user &&
      (req.user.role === "admin" ||
        (await Course.exists({ _id: quiz.courseId, instructorId: req.user._id })));

    if (isPrivileged) {
      return res.status(200).json({ success: true, quiz });
    }

    // Require enrollment for students before revealing questions at all
    const enrollment = req.user
      ? await require("../models/Enrollment").findOne({ studentId: req.user._id, courseId: quiz.courseId })
      : null;

    if (!enrollment) {
      return res.status(403).json({ success: false, message: "You must be enrolled to view this quiz" });
    }

    const safeQuiz = {
      _id: quiz._id,
      courseId: quiz.courseId,
      title: quiz.title,
      totalMarks: quiz.totalMarks,
      timeLimit: quiz.timeLimit,
      questions: quiz.questions.map((q) => ({
        _id: q._id,
        questionText: q.questionText,
        options: q.options,
        marks: q.marks,
      })),
    };

    res.status(200).json({ success: true, quiz: safeQuiz });
  } catch (error) {
    next(error);
  }
};

module.exports = { createQuiz, getQuizzesByCourse, getQuizById, submitQuiz, getQuizResults };