const mongoose = require("mongoose");

const lectureSchema = new mongoose.Schema(
  {
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    title: { type: String, required: true },
    videoUrl: { type: String, default: "" },
    pdfUrl: { type: String, default: "" },
    duration: { type: Number, default: 0 }, // in minutes
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Lecture", lectureSchema);