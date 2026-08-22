const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: {
    type: [String],
    validate: (v) => v.length >= 2,
    required: true,
  },
  correctOptionIndex: { type: Number, required: true },
  marks: { type: Number, default: 1 },
});

const quizSchema = new mongoose.Schema(
  {
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    title: { type: String, required: true },
    questions: [questionSchema],
    totalMarks: { type: Number, required: true },
    timeLimit: { type: Number, default: 10 }, // minutes
  },
  { timestamps: true }
);

module.exports = mongoose.model("Quiz", quizSchema);