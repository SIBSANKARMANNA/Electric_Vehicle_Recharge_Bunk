// controllers/authController.js
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const logger = require("../utils/logger");

const JWT_SECRET = process.env.JWT_SECRET || "secret123"; // set in .env

// Register
exports.register = async (req, res) => {
  try {
    // await User.deleteMany();
    const { name, email, password, role, mobile, vehicle } = req.body;
    logger.info(`Registration attempt: ${email}`);

    const existing = await User.findOne({ email });
    if (existing) {
      logger.warn(`Registration failed: ${email} already exists`);
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role: role || "user",
      mobile,
      vehicle
    });
    logger.info(`User registered: ${email} with role ${user.role}`);
    res.status(201).json({ message: "User registered", user: { id: user._id, email: user.email, role: user.role } });
  } catch (err) {
    logger.error(`Registration error for ${email}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    // await User.deleteMany();
    const { email, password } = req.body;
    logger.info(`Login attempt: ${email}`);

    const user = await User.findOne({ email });
    if (!user) {
      logger.warn(`Login failed: ${email} not found`);
      return res.status(404).json({ message: "User not found" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      logger.warn(`Login failed: ${email} invalid credentials`);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    logger.info(`Login successful: ${email}`);

    res.json({
      message: "Login successful",
      token,
      user: { id: user._id, email: user.email, role: user.role }
    });
  } catch (err) {
    logger.error(`Login error for ${email}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};
