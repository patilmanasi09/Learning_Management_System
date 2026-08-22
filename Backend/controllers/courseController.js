const Course = require("../models/Course");
const Lecture = require("../models/Lecture");
const Enrollment = require("../models/Enrollment");

// @route   GET /api/courses
// @access  Public (published only) / Admin sees all
const getCourses = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (!req.user) {
      filter.published = true; // guests
    } else if (req.user.role === "student") {
      filter.published = true;
    } else if (req.user.role === "instructor" && req.query.mine === "true") {
      filter.instructorId = req.user._id; // instructor sees own drafts too
    }
    // admin: no filter — sees everything, published or not

    if (category) filter.category = category;
    if (search) filter.title = { $regex: search, $options: "i" };

    const courses = await Course.find(filter)
      .populate("instructorId", "name email profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: courses.length, courses });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/courses/:id
// @access  Public
const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate(
      "instructorId",
      "name email profileImage"
    );

    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    const lectures = await Lecture.find({ courseId: course._id }).sort({ order: 1 });

    res.status(200).json({ success: true, course, lectures });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/courses
// @access  Private (Instructor)
const createCourse = async (req, res, next) => {
  try {
    const { title, description, price, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ success: false, message: "Title, description and category are required" });
    }

    const course = await Course.create({
      title,
      description,
      price: price || 0,
      category,
      instructorId: req.user._id,
      thumbnail: req.file ? `/uploads/thumbnails/${req.file.filename}` : "",
    });

    res.status(201).json({ success: true, course });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/courses/:id
// @access  Private (Instructor - owner only, or Admin)
const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    // Ownership check: only the owning instructor or an admin can edit
    if (req.user.role !== "admin" && course.instructorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to update this course" });
    }

    const { title, description, price, category, published } = req.body;

    if (title) course.title = title;
    if (description) course.description = description;
    if (price !== undefined) course.price = price;
    if (category) course.category = category;
    if (published !== undefined) course.published = published;
    if (req.file) course.thumbnail = `/uploads/thumbnails/${req.file.filename}`;

    await course.save();

    res.status(200).json({ success: true, course });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/courses/:id
// @access  Private (Instructor - owner only, or Admin)
const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    if (req.user.role !== "admin" && course.instructorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to delete this course" });
    }

    // Cascade delete related lectures & enrollments to avoid orphaned data
    await Lecture.deleteMany({ courseId: course._id });
    await Enrollment.deleteMany({ courseId: course._id });
    await course.deleteOne();

    res.status(200).json({ success: true, message: "Course and related data deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCourses, getCourseById, createCourse, updateCourse, deleteCourse };