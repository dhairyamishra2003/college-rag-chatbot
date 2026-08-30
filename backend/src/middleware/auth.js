import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.model.js";
import mongoose from "mongoose";

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authentication required. No token provided." });
    }

    const token = authHeader.split(" ")[1];
    const secret = env.jwtSecret || "default_super_secret_jwt_key_rag_college";
    const decoded = jwt.verify(token, secret);

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(decoded.id)) {
      const user = await User.findById(decoded.id);
      if (user) {
        req.user = user;
        return next();
      }
    }

    // Attach decoded user
    req.user = {
      _id: decoded.id,
      id: decoded.id,
      name: decoded.name || "Demo User",
      role: decoded.role || "student",
    };
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
};

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden: Admin privileges required." });
  }
  next();
};
