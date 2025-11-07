// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const {getProfile, updateProfile} = require("../controllers/profileController");
const { authMiddleware } = require("../middleware/auth");

// Protected route for regular users
router.get("/", authMiddleware, getProfile);
router.put("/update", authMiddleware, updateProfile);

module.exports = router;


