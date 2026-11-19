import users from "../../Models/Users/users.js";
import logs from "../../Models/Users/logs.js";
import bcrypt from "bcrypt";
import { ROLES, ALL_PERMISSIONS } from "../../Constants/permissions.js";

const PROTECTED_USER_ID = "67dac1d71e4020e195b0b590";

export const updateUser = async (req, res) => {
  const id = req.params.id;
  const requesterRole = req.user?.role;
  const requesterId = req.userId;
  const isAdmin = requesterRole === "Admin";

  // Prevent editing of the protected user
  if (id === PROTECTED_USER_ID) {
    return res.status(403).json({ error: "This user cannot be edited." });
  }

  try {
    const existingUser = await users.findById(id);
    if (!existingUser) {
      return res.status(404).json({ error: "User not found." });
    }

    const updates = { lastModifiedBy: requesterId };

    // ========== Basic text fields ==========
    const fields = [
      "firstName",
      "secondName",
      "lastName",
      "userName",
      "dateOfBirth",
      "gender",
      "contacts",
      "address",
      "title",
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    // ========== Email (normalize + duplicate check) ==========
    if (req.body.email !== undefined) {
      const email = String(req.body.email).toLowerCase().trim();
      if (email !== existingUser.email) {
        const emailTaken = await users.findOne({ email, _id: { $ne: id } });
        if (emailTaken) {
          return res.status(400).json({ error: "Email already in use." });
        }
      }
      updates.email = email;
    }

    // ========== Username (duplicate check) ==========
    if (req.body.userName !== undefined) {
      const userName = String(req.body.userName).trim().toLowerCase();
      if (userName !== existingUser.userName) {
        const nameTaken = await users.findOne({ userName, _id: { $ne: id } });
        if (nameTaken) {
          return res.status(400).json({ error: "Username already in use." });
        }
      }
      updates.userName = userName;
    }

    // ========== Password ==========
    if (req.body.password) {
      if (String(req.body.password).length < 6) {
        return res
          .status(400)
          .json({ error: "Password must be at least 6 characters long." });
      }
      updates.password = await bcrypt.hash(String(req.body.password), 12);
    }

    // ========== Photo (only overwrite if a new file was uploaded) ==========
    // Note: multer field name is "photo" in the EditUser form
    if (req.file) {
      updates.photo = req.file.filename;
    }

    // ========== Status (Admin only, cannot deactivate yourself) ==========
    if (req.body.status !== undefined) {
      if (!["Active", "Inactive"].includes(req.body.status)) {
        return res.status(400).json({ error: "Invalid status." });
      }
      if (!isAdmin) {
        return res
          .status(403)
          .json({ error: "Only Admins can change user status." });
      }
      if (id === String(requesterId) && req.body.status === "Inactive") {
        return res
          .status(400)
          .json({ error: "You cannot deactivate your own account." });
      }
      updates.status = req.body.status;
    }

    // ========== Role & Permissions (Admin only) ==========
    if (req.body.role !== undefined || req.body.permissions !== undefined) {
      if (!isAdmin) {
        return res
          .status(403)
          .json({ error: "Only Admins can change roles or permissions." });
      }
      if (id === String(requesterId)) {
        return res
          .status(400)
          .json({ error: "You cannot change your own role or permissions." });
      }

      const role = req.body.role ?? existingUser.role;
      if (!ROLES[role]) {
        return res.status(400).json({ error: "Invalid role." });
      }

      // Start from the role's default permissions
      let finalPermissions = [...ROLES[role].permissions];

      // 🔑 Parse incoming permissions — multipart sends it as a JSON STRING
      let incomingPermissions;
      if (typeof req.body.permissions === "string") {
        try {
          incomingPermissions = JSON.parse(req.body.permissions);
        } catch {
          return res
            .status(400)
            .json({ error: "Invalid permissions format." });
        }
      } else if (Array.isArray(req.body.permissions)) {
        incomingPermissions = req.body.permissions;
      }

      // If a list was provided (even an empty array) → use it as the final set.
      // Empty array [] → no custom permissions.
      if (Array.isArray(incomingPermissions)) {
        finalPermissions = incomingPermissions.filter((p) =>
          ALL_PERMISSIONS.includes(p)
        );
      }

      updates.role = role;
      updates.permissions = finalPermissions;
    }

    // ========== Apply update ==========
    const updatedUser = await users.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(400).json({ error: "Failed to update user." });
    }

    const userObj = updatedUser.toObject();
    delete userObj.password;

    // ========== Log update ==========
    await logs.create({
      userId: id,
      action: "User Updated Profile",
      details: `User ${userObj.firstName} ${userObj.lastName} updated by ${
        requesterRole || "unknown"
      }.`,
      performedBy: requesterId,
    });

    res.status(200).json(userObj);
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ error: "Internal server error." });
  }
};

// Delete User
export const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await users.findById(id);

    if (!user) {
      return res.status(404).json("User not found.");
    }

    if (req.userId !== user._id.toString()) {
      return res
        .status(401)
        .json("You are not authorized to delete this user.");
    }

    await users.findByIdAndDelete(id);
    return res.status(200).json("User deleted.");
  } catch (error) {
    return res.status(500).json({ error: "An error occurred." });
  }
};

// Get All Users
export const getAllUsers = async (req, res) => {
  try {
    const allUsers = await users.find();
    return res.status(200).json(allUsers);
  } catch (error) {
    return res
      .status(500)
      .json({ error: "An error occurred while fetching users." });
  }
};

// Get User by ID
export const getUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await users.findById(id);

    if (!user) {
      return res.status(404).json("User not found.");
    }

    const { password, ...userDetails } = user._doc;
    return res.status(200).json(userDetails);
  } catch (error) {
    return res
      .status(500)
      .json({ error: "An error occurred while fetching the user." });
  }
};

//Change User Status
export const userStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await users.findById(id);

    //Prevent editing of the protected user
    const PROTECTED_USER_ID = "67dac1d71e4020e195b0b590";
    if (id === PROTECTED_USER_ID) {
      return res.status(403).json({ error: "This user cannot be edited." });
    }

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    // Toggle between Active and Inactive
    user.status = user.status === "Active" ? "Inactive" : "Active";
    await user.save();

    //Logsof status change
    await logs.create({
      userId: id,
      action: "User Status Changed",
      details: `User ${user.firstName} ${user.lastName} changed status to ${user.status}.`,
    });

    res.status(200).json({
      message: `User ${user.status} successfully`,
      status: user.status,
    });
  } catch (error) {
    console.error("Error updating user status:", error);
    res.status(500).json({ error: "Internal server error." });
  }
};
