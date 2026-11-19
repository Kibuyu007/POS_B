import jwt from "jsonwebtoken";

export const verifyUser = (req, res, next) => {
  const token = req.cookies.accessToken;

  if (!token) {
    return res.status(401).json({
      message: "You are not authorized to perform this action, or your session has expired.",
    });
  }

  if (!process.env.MYCODE) {
    return res.status(500).json({
      message: "JWT secret is not set in environment.",
    });
  }

  jwt.verify(token, process.env.MYCODE, (err, payload) => {
    if (err) {
      return res.status(401).json({
        error: "Invalid or expired token.",
      });
    }

    // Attach full info
    req.userId = payload.id;
    req.user = {
      id: payload.id,
      role: payload.role,
      permissions: payload.permissions || [],
    };

    next();
  });
};

// Permission checker (use only when needed)
export const checkPermission = (...requiredPermissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }

    const userPermissions = req.user.permissions || [];

    const hasPermission = requiredPermissions.every((permission) =>
      userPermissions.includes(permission)
    );

    if (!hasPermission) {
      return res.status(403).json({
        error: "You do not have permission to perform this action.",
      });
    }

    next();
  };
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    status: statusCode,
    message: err.message,
    errorStack: process.env.NODE_ENV === "development" ? err.stack : "",
  });
};