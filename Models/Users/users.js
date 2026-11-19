import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    secondName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    userName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    gender: {
      type: String,
      required: true,
      enum: ["Male", "Female", "Other"],
    },
    contacts: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: function (v) {
          return /\S+@\S+\.\S+/.test(v);
        },
        message: "Invalid Email format",
      },
    },
    password: {
      type: String,
      required: true,
      select: false, // Don't return password by default
    },
    photo: {
      type: String,
      default: null,
    },

    // ========== NEW ROLE SYSTEM ==========
    role: {
      type: String,
      required: true,
      enum: ["Admin", "Manager", "Cashier", "Accountant"],
      default: "Cashier",
    },

    // Final effective permissions (can be customized per user)
    permissions: {
      type: [String],
      default: [],
    },
    // ====================================

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
    },
  },
  { timestamps: true }
);

// Optional: helpful method
userSchema.methods.hasPermission = function (permission) {
  return this.permissions?.includes(permission);
};

export default mongoose.model("Users", userSchema);