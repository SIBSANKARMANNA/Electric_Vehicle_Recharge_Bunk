// routes/bookingRoutes.js
const express = require("express");
const router = express.Router();
const { authMiddleware,adminOnly } = require("../middleware/auth");
const {
  bookSlot,
  cancelBooking,
  getMyBookings,
  getAdminBookings,
  updateBookingStatus
} = require("../controllers/bookingController");

// User actions
router.post("/", authMiddleware, bookSlot);
router.get("/", authMiddleware, getMyBookings);
router.get("/admin", authMiddleware, adminOnly, getAdminBookings);
router.put("/:id/cancel", authMiddleware, cancelBooking);
router.put("/:bookingId/status", authMiddleware, adminOnly, updateBookingStatus);


module.exports = router;
