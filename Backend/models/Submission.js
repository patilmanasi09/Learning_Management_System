const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
  {
    assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Assignment", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fileUrl: { type: String, required: true },
    marks: { type: Number, default: null },
    feedback: { type: String, default: "" },
    status: { type: String, enum: ["pending", "evaluated"], default: "pending" },
  },
  { timestamps: { createdAt: "submittedAt", updatedAt: true } }
);

submissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });

module.exports = mongoose.model("Submission", submissionSchema);