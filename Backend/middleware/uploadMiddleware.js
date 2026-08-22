const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure upload directories exist
const dirs = ["uploads/thumbnails", "uploads/videos", "uploads/pdfs", "uploads/assignments"];
dirs.forEach((dir) => {
  const fullPath = path.join(__dirname, "..", dir);
  if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let folder = "uploads/others";
    if (file.fieldname === "thumbnail") folder = "uploads/thumbnails";
    else if (file.fieldname === "video") folder = "uploads/videos";
    else if (file.fieldname === "pdf") folder = "uploads/pdfs";
    else if (file.fieldname === "assignmentFile") folder = "uploads/assignments";

    cb(null, path.join(__dirname, "..", folder));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = {
    thumbnail: ["image/jpeg", "image/png", "image/webp"],
    video: ["video/mp4", "video/webm", "video/ogg"],
    pdf: ["application/pdf"],
    assignmentFile: ["application/pdf", "image/jpeg", "image/png", "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  };

  const allowedTypes = allowed[file.fieldname];
  if (!allowedTypes) return cb(new Error(`Unexpected field: ${file.fieldname}`), false);

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type for ${file.fieldname}. Allowed: ${allowedTypes.join(", ")}`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB max (videos are big)
});

module.exports = upload;