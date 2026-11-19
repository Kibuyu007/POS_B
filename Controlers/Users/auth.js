import users from "../../Models/Users/users.js";
import logs from "../../Models/Users/logs.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { ROLES, ALL_PERMISSIONS } from "../../Constants/permissions.js";

// Register User
export const register = async (req, res) => {
  try {
    const {
      firstName,
      secondName,
      lastName,
      userName,
      dateOfBirth,
      gender,
      contacts,
      address,
      title,
      email,
      password,
      role = "Cashier", // default role
      permissions,
    } = req.body;

    // ========== Validations ==========
    if (!email || !password || !userName) {
      return res
        .status(400)
        .json({ error: "Email, username and password are required." });
    }

    // Check if user already exists (by email or username)
    const existingUser = await users.findOne({
      $or: [{ email }, { userName }],
    });

    if (existingUser) {
      return res
        .status(400)
        .json({ error: "User with this email or username already exists." });
    }

    // Validate role
    if (!ROLES[role]) {
      return res.status(400).json({ error: "Invalid role selected." });
    }

    // Security: Only Admin can create Admin or Manager
    if (["Admin", "Manager"].includes(role) && req.user?.role !== "Admin") {
      return res.status(403).json({
        error: "Only Admins can assign Admin or Manager roles.",
      });
    }

    // ========== Handle Permissions ==========
    let finalPermissions = [...ROLES[role].permissions]; // start from role defaults

    // If frontend sent custom permissions → use them (this allows removing some)
    if (Array.isArray(permissions)) {
      finalPermissions = permissions.filter((p) => ALL_PERMISSIONS.includes(p));
    }

    // ========== Hash Password ==========
    const hashedPassword = await bcrypt.hash(password, 12);

    // ========== Create User ==========
    const newUser = await users.create({
      firstName,
      secondName,
      lastName,
      userName,
      dateOfBirth,
      gender,
      contacts,
      address,
      title,
      email,
      password: hashedPassword,
      photo: req.file ? req.file.filename : null,
      role,
      permissions: finalPermissions,
      status: "Active",
      createdBy: req.userId,
    });

    // Remove password before sending response
    const userResponse = newUser.toObject();
    delete userResponse.password;

    return res.status(201).json({
      data: userResponse,
      message: "User created successfully!",
    });
  } catch (error) {
    console.error("Error Registering User:", error);
    return res.status(500).json({ error: error.message });
  }
};

//Login User
export const login = async (req, res) => {
  try {
    const { userName, password } = req.body;

    if (!userName || !password) {
      return res
        .status(400)
        .json({ error: "Username and password are required." });
    }

    // Find user (include password because we set select: false in the model)
    const existingUser = await users.findOne({ userName }).select("+password");

    if (!existingUser) {
      return res.status(400).json({ error: "Invalid username or password." });
    }

    // Check if account is active
    if (existingUser.status === "Inactive") {
      return res.status(403).json({
        error: "Your account is deactivated. Please contact support.",
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser.password,
    );
    if (!isPasswordValid) {
      return res.status(400).json({ error: "Invalid username or password." });
    }

    // Get permissions (prefer the ones saved on the user, fallback to role defaults)
    const userPermissions =
      existingUser.permissions?.length > 0
        ? existingUser.permissions
        : ROLES[existingUser.role]?.permissions || [];

    // Generate token with role + permissions
    const token = jwt.sign(
      {
        id: existingUser._id,
        role: existingUser.role,
        permissions: userPermissions,
      },
      process.env.MYCODE,
      { expiresIn: "3h" },
    );

    // Set cookie
    res.cookie("accessToken", token, {
      maxAge: 1000 * 60 * 60 * 3, // 3 hours (match token expiry)
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      secure: process.env.NODE_ENV === "production",
    });

    // Log the login
    await logs.create({
      userId: existingUser._id,
      action: "User Logged In",
      details: `User ${existingUser.firstName} ${existingUser.lastName} logged in.`,
    });

    // Prepare user data without password
    const userData = existingUser.toObject();
    delete userData.password;

    // Attach the resolved permissions so frontend has them immediately
    userData.permissions = userPermissions;

    return res.status(200).json({
      token,
      user: userData,
    });
  } catch (error) {
    console.error("Error Logging In:", error);
    return res.status(500).json({ error: "Internal server error." });
  }
};

// Logout User
export const logout = async (req, res) => {
  try {
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });

    res.status(200).json({ message: "Logged out successfully." });
  } catch (error) {
    res.status(500).json({ error: "Internal server error." });
  }
};  
