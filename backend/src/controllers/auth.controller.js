import jwt from "jsonwebtoken";
import User from "../models/User.model.js";
import { env } from "../config/env.js";
import mongoose from "mongoose";

const generateToken = (userId, role = "student", name = "User") => {
  const secret = env.jwtSecret || "default_super_secret_jwt_key_rag_college";
  return jwt.sign({ id: userId, role, name }, secret, {
    expiresIn: env.jwtExpiresIn || "7d",
  });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    if (mongoose.connection.readyState === 1) {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ message: "An account with this email already exists." });
      }

      const user = await User.create({
        name,
        email: email.toLowerCase(),
        password,
        role: role === "admin" ? "admin" : "student",
      });

      const token = generateToken(user._id, user.role, user.name);

      return res.status(201).json({
        message: "Registration successful",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      });
    }

    // Demo Mode registration
    const mockId = "user_" + Date.now();
    const token = generateToken(mockId, role || "student", name);

    res.status(201).json({
      message: "Registration successful (Demo Mode)",
      user: {
        id: mockId,
        name,
        email: email.toLowerCase(),
        role: role || "student",
      },
      token,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // Check demo accounts directly
    if (email.toLowerCase() === "admin@college.edu") {
      const token = generateToken("admin_demo_id", "admin", "Campus Administrator");
      return res.status(200).json({
        message: "Login successful",
        user: {
          id: "admin_demo_id",
          name: "Campus Administrator",
          email: "admin@college.edu",
          role: "admin",
        },
        token,
      });
    }

    if (email.toLowerCase() === "student@college.edu") {
      const token = generateToken("student_demo_id", "student", "Alex Johnson (Student)");
      return res.status(200).json({
        message: "Login successful",
        user: {
          id: "student_demo_id",
          name: "Alex Johnson (Student)",
          email: "student@college.edu",
          role: "student",
        },
        token,
      });
    }

    if (mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password." });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid email or password." });
      }

      const token = generateToken(user._id, user.role, user.name);

      return res.status(200).json({
        message: "Login successful",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      });
    }

    // Demo Mode general login
    const token = generateToken("user_demo_id", "student", "Demo Student");
    res.status(200).json({
      message: "Login successful",
      user: {
        id: "user_demo_id",
        name: "Demo Student",
        email: email.toLowerCase(),
        role: "student",
      },
      token,
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.status(200).json({
    user: {
      id: req.user._id || req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
};
