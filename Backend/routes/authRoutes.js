const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  logoutUser,
  getProfile,
  forgotPassword,
  resetPassword,
  getAllUsers, toggleUserStatus 
} = require("../controllers/authController");
const { verifyToken } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", verifyToken, logoutUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/profile", verifyToken, getProfile);
router.get("/users", verifyToken, authorizeRoles("admin"), getAllUsers);
router.put("/users/:id/status", verifyToken, authorizeRoles("admin"), toggleUserStatus);

module.exports = router;