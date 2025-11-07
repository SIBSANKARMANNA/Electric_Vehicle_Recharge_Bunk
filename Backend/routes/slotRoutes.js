// routes/slotRoutes.js
const express = require("express");
const router = express.Router();
const { authMiddleware, adminOnly } = require("../middleware/auth");
const {
  createSlot,
  getSlotsByBunk,
  updateSlot,
  deleteSlot
} = require("../controllers/slotController");

router.post("/", authMiddleware, adminOnly, createSlot);
router.get("/:bunkId", authMiddleware, getSlotsByBunk);
router.put("/:id", authMiddleware, adminOnly, updateSlot);
router.delete("/:id", authMiddleware, adminOnly, deleteSlot);

module.exports = router;
