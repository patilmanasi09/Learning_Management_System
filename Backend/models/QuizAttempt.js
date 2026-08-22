const mongoose = require("mongoose");

const quizAttemptSchema = new mongoose.Schema(
  {
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    answers: [{ type: Number }], // selected option index per question
    score: { type: Number, required: true },
  },
  { timestamps: { createdAt: "attemptDate", updatedAt: false } }
);

module.exports = mongoose.model("QuizAttempt", quizAttemptSchema);