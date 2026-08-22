const Lecture = require("../models/Lecture");
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

// Helper: verify the requesting instructor owns the parent course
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

// @route   POST /api/lectures
// @access  Private (Instructor - owner only)
const createLecture = async (req, res, next) => {
  try {
    const { courseId, title, order } = req.body;

    if (!courseId || !title) {
      return res.status(400).json({ success: false, message: "courseId and title are required" });
    }

    await assertCourseOwnership(courseId, req.user);

    const lecture = await Lecture.create({
      courseId,
      title,
      order: order || 0,
      videoUrl: req.files?.video ? `/uploads/videos/${req.files.video[0].filename}` : "",
      pdfUrl: req.files?.pdf ? `/uploads/pdfs/${req.files.pdf[0].filename}` : "",
    });

    res.status(201).json({ success: true, lecture });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/lectures/:courseId
// @access  Public metadata; video/pdf URLs gated for paid courses
const getLecturesByCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    const lectures = await Lecture.find({ courseId: req.params.courseId }).sort({ order: 1 });

    // Determine if the requester has full access
    let hasAccess = course.price === 0; // free courses are always fully accessible

    if (!hasAccess && req.user) {
      if (req.user.role === "admin") hasAccess = true;
      else if (req.user.role === "instructor" && course.instructorId.toString() === req.user._id.toString()) {
        hasAccess = true;
      } else if (req.user.role === "student") {
        const enrollment = await Enrollment.findOne({ studentId: req.user._id, courseId: course._id });
        hasAccess = !!enrollment;
      }
    }

    // Strip file URLs (but keep titles/order visible) if no access — lets the UI show a locked preview
    const responseLectures = hasAccess
      ? lectures
      : lectures.map((l) => ({
          _id: l._id,
          courseId: l.courseId,
          title: l.title,
          order: l.order,
          duration: l.duration,
          locked: true,
        }));

    res.status(200).json({ success: true, count: lectures.length, hasAccess, lectures: responseLectures });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/lectures/:id
// @access  Private (Instructor - owner only)
const updateLecture = async (req, res, next) => {
  try {
    const lecture = await Lecture.findById(req.params.id);
    if (!lecture) {
      return res.status(404).json({ success: false, message: "Lecture not found" });
    }

    await assertCourseOwnership(lecture.courseId, req.user);

    const { title, order } = req.body;
    if (title) lecture.title = title;
    if (order !== undefined) lecture.order = order;
    if (req.files?.video) lecture.videoUrl = `/uploads/videos/${req.files.video[0].filename}`;
    if (req.files?.pdf) lecture.pdfUrl = `/uploads/pdfs/${req.files.pdf[0].filename}`;

    await lecture.save();
    res.status(200).json({ success: true, lecture });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/lectures/:id
// @access  Private (Instructor - owner only)
const deleteLecture = async (req, res, next) => {
  try {
    const lecture = await Lecture.findById(req.params.id);
    if (!lecture) {
      return res.status(404).json({ success: false, message: "Lecture not found" });
    }

    await assertCourseOwnership(lecture.courseId, req.user);
    await lecture.deleteOne();

    res.status(200).json({ success: true, message: "Lecture deleted" });
  } catch (error) {
    next(error);
  }
};


module.exports = { createLecture, getLecturesByCourse, updateLecture, deleteLecture };