import express from "express";
import multer from "multer";
import { verifyUser, checkPermission } from "../../Middleware/verifyToken.js";
import {
  deleteUser,
  getAllUsers,
  getUser,
  updateUser,
  userStatus,
} from "../../Controlers/Users/users.js";
import { PERMISSIONS } from "../../Constants/permissions.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "pfps/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  },
});

const upload = multer({ storage });

// ======================
// USER MANAGEMENT ROUTES
// ======================

// Update user → Only people with user management permission
router.put(
  "/update/:id",
  verifyUser,
  checkPermission(PERMISSIONS.ACCESS_USER_MANAGEMENT),
  upload.single("photo"),
  updateUser
);

// Delete user → Only people with user management permission
router.delete(
  "/delete/:id",
  verifyUser,
  checkPermission(PERMISSIONS.ACCESS_USER_MANAGEMENT),
  deleteUser
);

// Get all users → Only people with user management permission
router.get(
  "/allUsers",

  getAllUsers
);

// Get single user → Only people with user management permission
router.get(
  "/user/:id",

  getUser
);

// Change user status (Active/Inactive) → Only people with user management permission
router.put(
  "/status/:id",
  verifyUser,
  checkPermission(PERMISSIONS.ACCESS_USER_MANAGEMENT),
  userStatus
);

export default router;