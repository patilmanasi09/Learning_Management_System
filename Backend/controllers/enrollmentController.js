const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const Lecture = require("../models/Lecture");

// @route   POST /api/enrollments
// @access  Private (Student)
const enrollInCourse = async (req, res, next) => {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({ success: false, message: "courseId is required" });
    }

    const course = await Course.findById(courseId);
    if (!course || !course.published) {
      return res.status(404).json({ success: false, message: "Course not found or not published" });
    }

    // Prevent duplicate enrollment (also enforced by unique index at DB level)
    const existing = await Enrollment.findOne({ studentId: req.user._id, courseId });
    if (existing) {
      return res.status(400).json({ success: false, message: "Already enrolled in this course" });
    }

    const enrollment = await Enrollment.create({
      studentId: req.user._id,
      courseId,
    });

    res.status(201).json({ success: true, enrollment });
  } catch (error) {
    // Handle race-condition duplicate via unique index
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Already enrolled in this course" });
    }
    next(error);
  }
};

// @route   GET /api/enrollments/student
// @access  Private (Student)
const getStudentEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ studentId: req.user._id })
      .populate({
        path: "courseId",
        select: "title thumbnail category price instructorId",
        populate: { path: "instructorId", select: "name" },
      })
      .sort({ enrolledAt: -1 });

    res.status(200).json({ success: true, count: enrollments.length, enrollments });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/enrollments/course/:courseId
// @access  Private (Instructor - owner only, or Admin) — list students enrolled in a course
const getCourseEnrollments = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    if (req.user.role !== "admin" && course.instructorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to view this course's enrollments" });
    }

    const enrollments = await Enrollment.find({ courseId: req.params.courseId })
      .populate("studentId", "name email profileImage")
      .sort({ enrolledAt: -1 });

    res.status(200).json({ success: true, count: enrollments.length, enrollments });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/enrollments/progress
// @access  Private (Student)
// Body: { courseId, lectureId }  -> marks a single lecture as completed and recalculates %
const updateProgress = async (req, res, next) => {
  try {
    const { courseId, lectureId } = req.body;

    if (!courseId || !lectureId) {
      return res.status(400).json({ success: false, message: "courseId and lectureId are required" });
    }

    const enrollment = await Enrollment.findOne({ studentId: req.user._id, courseId });
    if (!enrollment) {
      return res.status(404).json({ success: false, message: "Enrollment not found" });
    }

    // Verify the lecture actually belongs to this course
    const lecture = await Lecture.findOne({ _id: lectureId, courseId });
    if (!lecture) {
      return res.status(404).json({ success: false, message: "Lecture not found in this course" });
    }

    // Add to completedLectures if not already present (avoid duplicates)
    const alreadyCompleted = enrollment.completedLectures.some(
      (id) => id.toString() === lectureId
    );
    if (!alreadyCompleted) {
      enrollment.completedLectures.push(lectureId);
    }

    // Recalculate progress % based on total lectures in the course
    const totalLectures = await Lecture.countDocuments({ courseId });
    const completedCount = enrollment.completedLectures.length;

    enrollment.progress = totalLectures > 0
      ? Math.round((completedCount / totalLectures) * 100)
      : 0;

    enrollment.completed = enrollment.progress === 100;

    await enrollment.save();

    res.status(200).json({ success: true, enrollment });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  enrollInCourse,
  getStudentEnrollments,
  getCourseEnrollments,
  updateProgress,
};