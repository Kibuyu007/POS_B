import express from "express";
import { login, logout, register } from "../../Controlers/Users/auth.js";
import multer from "multer";
import { verifyUser, checkPermission } from "../../Middleware/verifyToken.js";

const router = express.Router();

// Multer Storage Configuration (File Upload)
const storage = multer.diskStorage({
  destination: "./images",
  filename: (req, file, callback) => {
    callback(null, `${Date.now()}_${file.originalname}`);
  },
});

const upload = multer({ storage });

// ======================
// ROUTES
// ======================

// Register → Only users with "canAccessUserManagement" permission can create new users
router.post(
  "/register",
  verifyUser,
  checkPermission("canAccessUserManagement"),
  upload.single("file"),
  register
);

// Login → Public (no middleware)
router.post("/login", login);

// Logout → Must be logged in
router.get("/logout", verifyUser, logout);

export default router;