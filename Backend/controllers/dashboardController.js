const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Submission = require("../models/Submission");
const QuizAttempt = require("../models/QuizAttempt");
const Quiz = require("../models/Quiz");

// @route   GET /api/dashboard/admin
// @access  Private (Admin)
const getAdminDashboard = async (req, res, next) => {
  try {
    const [totalStudents, totalInstructors, totalCourses, totalEnrollments, recentRegistrations] =
      await Promise.all([
        User.countDocuments({ role: "student" }),
        User.countDocuments({ role: "instructor" }),
        Course.countDocuments(),
        Enrollment.countDocuments(),
        User.find().sort({ createdAt: -1 }).limit(5).select("name email role createdAt"),
      ]);

    const activeUsers = await User.countDocuments({ isActive: true });

    // Course report: enrollments grouped per course
    const courseReports = await Enrollment.aggregate([
      {
        $group: {
          _id: "$courseId",
          enrollmentCount: { $sum: 1 },
          avgProgress: { $avg: "$progress" },
        },
      },
      {
        $lookup: {
          from: "courses",
          localField: "_id",
          foreignField: "_id",
          as: "course",
        },
      },
      { $unwind: "$course" },
      {
        $project: {
          courseTitle: "$course.title",
          enrollmentCount: 1,
          avgProgress: { $round: ["$avgProgress", 1] },
        },
      },
      { $sort: { enrollmentCount: -1 } },
      { $limit: 10 },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalInstructors,
        totalCourses,
        totalEnrollments,
        activeUsers,
      },
      recentRegistrations,
      courseReports,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/dashboard/instructor
// @access  Private (Instructor)
const getInstructorDashboard = async (req, res, next) => {
  try {
    const instructorId = req.user._id;

    const myCourses = await Course.find({ instructorId }).select("title published price category");
    const courseIds = myCourses.map((c) => c._id);

    const totalStudents = await Enrollment.countDocuments({ courseId: { $in: courseIds } });

    // Pending assignment submissions across all their courses
    const pendingSubmissions = await Submission.countDocuments({
      status: "pending",
      assignmentId: {
        $in: await require("../models/Assignment")
          .find({ courseId: { $in: courseIds } })
          .distinct("_id"),
      },
    });

    // Quiz performance: average score % per quiz for their courses
    const quizzes = await Quiz.find({ courseId: { $in: courseIds } }).select("title totalMarks");
    const quizIds = quizzes.map((q) => q._id);

    const quizPerformance = await QuizAttempt.aggregate([
      { $match: { quizId: { $in: quizIds } } },
      {
        $group: {
          _id: "$quizId",
          avgScore: { $avg: "$score" },
          attempts: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "quizzes",
          localField: "_id",
          foreignField: "_id",
          as: "quiz",
        },
      },
      { $unwind: "$quiz" },
      {
        $project: {
          quizTitle: "$quiz.title",
          totalMarks: "$quiz.totalMarks",
          avgScore: { $round: ["$avgScore", 1] },
          attempts: 1,
        },
      },
    ]);

    // Per-course enrollment breakdown
    const coursePerformance = await Enrollment.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      {
        $group: {
          _id: "$courseId",
          studentCount: { $sum: 1 },
          avgProgress: { $avg: "$progress" },
          completedCount: { $sum: { $cond: ["$completed", 1, 0] } },
        },
      },
      {
        $lookup: {
          from: "courses",
          localField: "_id",
          foreignField: "_id",
          as: "course",
        },
      },
      { $unwind: "$course" },
      {
        $project: {
          courseTitle: "$course.title",
          studentCount: 1,
          completedCount: 1,
          avgProgress: { $round: ["$avgProgress", 1] },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalCourses: myCourses.length,
        totalStudents,
        pendingSubmissions,
      },
      myCourses,
      quizPerformance,
      coursePerformance,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/dashboard/student
// @access  Private (Student)
const getStudentDashboard = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    const enrollments = await Enrollment.find({ studentId })
      .populate("courseId", "title thumbnail category")
      .sort({ enrolledAt: -1 });

    const myCourses = enrollments.map((e) => ({
      course: e.courseId,
      progress: e.progress,
      completed: e.completed,
    }));

    const completedCourses = enrollments.filter((e) => e.completed).length;

    // Upcoming assignments: due within next 14 days, across enrolled courses, not yet submitted
    const courseIds = enrollments.map((e) => e.courseId?._id).filter(Boolean);
    const Assignment = require("../models/Assignment");
    const now = new Date();
    const twoWeeksOut = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    const upcomingAssignments = await Assignment.find({
      courseId: { $in: courseIds },
      dueDate: { $gte: now, $lte: twoWeeksOut },
    })
      .select("title dueDate courseId totalMarks")
      .sort({ dueDate: 1 });

    const mySubmittedIds = (
      await Submission.find({ studentId }).distinct("assignmentId")
    ).map((id) => id.toString());

    const pendingAssignments = upcomingAssignments.filter(
      (a) => !mySubmittedIds.includes(a._id.toString())
    );

    // Recent quiz scores
    const recentQuizScores = await QuizAttempt.find({ studentId })
      .populate("quizId", "title totalMarks")
      .sort({ attemptDate: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        totalCourses: enrollments.length,
        completedCourses,
      },
      myCourses,
      pendingAssignments,
      recentQuizScores,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAdminDashboard, getInstructorDashboard, getStudentDashboard };