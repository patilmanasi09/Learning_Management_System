const Assignment = require("../models/Assignment");
const Submission = require("../models/Submission");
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

// @route   POST /api/assignments
// @access  Private (Instructor - owner only)
const createAssignment = async (req, res, next) => {
  try {
    const { courseId, title, description, dueDate, totalMarks } = req.body;

    if (!courseId || !title || !description || !dueDate) {
      return res.status(400).json({ success: false, message: "courseId, title, description and dueDate are required" });
    }

    await assertCourseOwnership(courseId, req.user);

    const assignment = await Assignment.create({
      courseId,
      title,
      description,
      dueDate,
      totalMarks: totalMarks || 100,
    });

    res.status(201).json({ success: true, assignment });
  } catch (error) {
    next(error.statusCode ? error : error);
  }
};

// @route   GET /api/assignments/:courseId
// @access  Private (enrolled student, owning instructor, or admin)
const getAssignmentsByCourse = async (req, res, next) => {
  try {
    const assignments = await Assignment.find({ courseId: req.params.courseId }).sort({ dueDate: 1 });
    res.status(200).json({ success: true, count: assignments.length, assignments });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/submissions
// @access  Private (Student - must be enrolled)
const submitAssignment = async (req, res, next) => {
  try {
    const { assignmentId } = req.body;

    if (!assignmentId) {
      return res.status(400).json({ success: false, message: "assignmentId is required" });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Submission file is required" });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ success: false, message: "Assignment not found" });
    }

    // Must be enrolled in the parent course
    const enrollment = await Enrollment.findOne({
      studentId: req.user._id,
      courseId: assignment.courseId,
    });
    if (!enrollment) {
      return res.status(403).json({ success: false, message: "You must be enrolled in this course to submit" });
    }

    // Enforce deadline (comment out if late submissions should be allowed with a flag instead)
    const isLate = new Date() > new Date(assignment.dueDate);

    const submission = await Submission.findOneAndUpdate(
      { assignmentId, studentId: req.user._id },
      {
        fileUrl: `/uploads/assignments/${req.file.filename}`,
        status: "pending",
        marks: null,
        feedback: "",
      },
      { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
    );

    res.status(201).json({ success: true, submission, isLate });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/submissions/student
// @access  Private (Student) — all of the logged-in student's submissions
const getStudentSubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ studentId: req.user._id })
      .populate("assignmentId", "title dueDate totalMarks courseId")
      .sort({ submittedAt: -1 });

    res.status(200).json({ success: true, count: submissions.length, submissions });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/submissions/assignment/:assignmentId
// @access  Private (Instructor - owner only) — all submissions for grading
const getSubmissionsForAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.assignmentId);
    if (!assignment) {
      return res.status(404).json({ success: false, message: "Assignment not found" });
    }
    await assertCourseOwnership(assignment.courseId, req.user);

    const submissions = await Submission.find({ assignmentId: req.params.assignmentId })
      .populate("studentId", "name email")
      .sort({ submittedAt: -1 });

    res.status(200).json({ success: true, count: submissions.length, submissions });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/submissions/:id/evaluate
// @access  Private (Instructor - owner only)
const evaluateSubmission = async (req, res, next) => {
  try {
    const { marks, feedback } = req.body;
    const submission = await Submission.findById(req.params.id).populate("assignmentId");

    if (!submission) {
      return res.status(404).json({ success: false, message: "Submission not found" });
    }

    await assertCourseOwnership(submission.assignmentId.courseId, req.user);

    if (marks === undefined || marks < 0 || marks > submission.assignmentId.totalMarks) {
      return res.status(400).json({
        success: false,
        message: `Marks must be between 0 and ${submission.assignmentId.totalMarks}`,
      });
    }

    submission.marks = marks;
    submission.feedback = feedback || "";
    submission.status = "evaluated";
    await submission.save();

    res.status(200).json({ success: true, submission });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAssignment,
  getAssignmentsByCourse,
  submitAssignment,
  getStudentSubmissions,
  getSubmissionsForAssignment,
  evaluateSubmission,
};