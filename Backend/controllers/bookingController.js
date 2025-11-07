// controllers/bookingController.js
const Booking = require("../models/Booking");
const Slot = require("../models/Slot");
const Bunk = require("../models/Bunk");
const logger = require("../utils/logger");



exports.bookSlot = async (req, res) => {
  try {
    const { slotId } = req.body;
    logger.info(`User ${req.user.id} attempting to book slot ${slotId}`);

    // Atomic check-and-update to prevent race conditions
    const slot = await Slot.findOneAndUpdate(
      { _id: slotId, status: "available" },
      { status: "booked", bookedBy: req.user.id },
      { new: true }
    );

    if (!slot) {
      logger.warn(`Booking failed: Slot ${slotId} already booked or unavailable`);
      return res.status(400).json({ message: "Slot already booked or unavailable" });
    }

    const booking = await Booking.create({
      userId: req.user.id,
      bunkId: slot.bunkId,
      slotId: slot._id
    });

    // Emit real-time event to all clients
    const io = req.app.get("io");
    io.emit("slotUpdated", { slotId: slot._id, status: "booked" });

    logger.info(`Booking successful: User ${req.user.id} booked slot ${slotId}`);
    res.status(201).json({ message: "Slot booked successfully", booking });
  } catch (err) {
    logger.error(`Booking error for User ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    logger.info(`User ${req.user.id} attempting to cancel booking ${id}`);

    const booking = await Booking.findOne({ _id: id, userId: req.user.id });
    if (!booking) {
      logger.warn(`Cancellation failed: Booking ${id} not found`);
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "booked") {
      logger.warn(`Cancellation failed: Booking ${id} is not booked`);
      return res.status(400).json({ message: "Booking cannot be canceled" });
    }

    // Free slot
    const slot = await Slot.findById(booking.slotId);
    if (slot) {
      slot.status = "available";
      slot.bookedBy = null;
      await slot.save();

      // Emit update to clients
      const io = req.app.get("io");
      io.emit("slotUpdated", { slotId: slot._id, status: "available" });
    }

    booking.status = "canceled";
    await booking.save();

    logger.info(`Booking canceled: User ${req.user.id} canceled booking ${id}`);
    res.json({ message: "Booking canceled", booking });
  } catch (err) {
    logger.error(`Cancellation error for User ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};

// Get user's bookings (with latest status)
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id })
      .populate("bunkId", "name address")  // show bunk name & address
      .populate("slotId", "time status")   // show slot time & current status
      .sort({ createdAt: -1 });            // latest first
    // console.log("Fetched bookings:", bookings);
    logger.info(`Fetched bookings for User ${req.user.id}`);
    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (err) {
    console.error("Error fetching bookings:", err);
    logger.error(`Error fetching bookings for User ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};


// Get all bookings for admin's bunks
exports.getAdminBookings = async (req, res) => {
  try {
    // Step 1: Find all bunks owned by this admin
    const bunks = await Bunk.find({ adminId: req.user.id }).select("_id");
    const bunkIds = bunks.map(b => b._id);

    // Step 2: Find all bookings for these bunks
    const bookings = await Booking.find({ bunkId: { $in: bunkIds } })
      .populate("userId", "name email mobile vehicle") // show user info
      .populate("bunkId", "name address")              // bunk info
      .populate("slotId", "time status")               // slot info
      .sort({ createdAt: -1 });


    logger.info(`Fetched admin bookings for Admin ${req.user.id}`);
    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (err) {
    console.error("Error fetching admin bookings:", err);
    logger.error(`Error fetching admin bookings for Admin ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};


// Admin update booking status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;
    logger.info(`Admin ${req.user.id} updating booking ${bookingId} to status ${status}`);

    const allowedStatuses = ["booked", "canceled", "completed"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid booking status" });
    }

    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      { status },
      { new: true }
    )
      .populate("userId", "name email")
      .populate("bunkId", "name")
      .populate("slotId", "time");

    if (!booking) {
      logger.warn(`Update failed: Booking ${bookingId} not found`);
      return res.status(404).json({ message: "Booking not found" });
    }

    logger.info(`Booking updated: Admin ${req.user.id} updated booking ${bookingId} to status ${status}`);
    res.json({ message: "Booking status updated", booking });
  } catch (err) {
    logger.error(`Error updating booking ${bookingId} for Admin ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};


