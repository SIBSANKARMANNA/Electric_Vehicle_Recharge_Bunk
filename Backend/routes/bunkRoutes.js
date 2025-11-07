// routes/bunkRoutes.js
const express = require("express");
const router = express.Router();
const { authMiddleware, adminOnly } = require("../middleware/auth");
const {
  createBunk,
  getMyBunks,
  updateBunk,
  deleteBunk,
  searchNearbyBunks
} = require("../controllers/bunkController");

// Protected by JWT + Admin role
router.post("/", authMiddleware, adminOnly, createBunk);
router.get("/", authMiddleware, adminOnly, getMyBunks);
router.put("/:id", authMiddleware, adminOnly, updateBunk);
router.delete("/:id", authMiddleware, adminOnly, deleteBunk);
router.get("/search/nearby", authMiddleware, searchNearbyBunks);

module.exports = router;
