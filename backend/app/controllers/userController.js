const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const VALID_ROLES = ["admin", "user", "support"];

exports.register = async (req, res) => {
  const { username, password, role = "user" } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "username and password are required" });
  }
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ error: "password must be at least 6 characters" });
  }
  if (role && !VALID_ROLES.includes(role)) {
    return res.status(400).json({ error: "Invalid role" });
  }

  try {
    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(409).json({ error: "Username already exists" });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = new User({ username, password_hash, role });
    await user.save();

    return res.status(201).json({
      message: "User registered successfully",
      data: { id: user._id, username: user.username, role: user.role },
    });
  } catch (err) {
    console.error("Registration error:", err);
    return res.status(500).json({ error: "Registration failed" });
  }
};

exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "username and password are required" });
  }

  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const secret = process.env.JWT_SECRET_KEY;
    if (!secret) {
      console.error("JWT secret is not set in environment");
      return res.status(500).json({ error: "Authentication not configured" });
    }

    const token = jwt.sign(
      { id: user._id.toString(), username: user.username, role: user.role },
      secret,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: { id: user._id, username: user.username, role: user.role },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Login failed" });
  }
};

// Returns profile of the currently authenticated user by verifying token
exports.getProfile = async (req, res) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
    if (!token) return res.status(401).json({ error: "No token provided" });

    const secret = process.env.JWT_SECRET_KEY;
    if (!secret) {
      console.error("JWT secret is not set in environment");
      return res.status(500).json({ error: "Authentication not configured" });
    }

    const payload = jwt.verify(token, secret);
    if (!payload || !payload.id) {
      return res.status(401).json({ error: "Invalid token" });
    }

    const user = await User.findById(payload.id).select("_id username role");
    if (!user) return res.status(404).json({ error: "User not found" });

    return res.status(200).json({ data: user });
  } catch (err) {
    console.error("Profile error:", err);
    return res.status(401).json({ error: "Invalid token or token expired" });
  }
};
