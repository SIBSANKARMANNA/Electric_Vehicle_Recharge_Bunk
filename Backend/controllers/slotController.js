// controllers/slotController.js
const Slot = require("../models/Slot");
const Bunk = require("../models/Bunk");
const logger = require("../utils/logger");

// Create slots for a bunk
exports.createSlot = async (req, res) => {
  try {
    const { bunkId, time } = req.body;
    logger.info(`Admin ${req.user.id} creating slot for Bunk ${bunkId} at ${time}`);

    // verify that bunk belongs to admin
    const bunk = await Bunk.findOne({ _id: bunkId, adminId: req.user.id });
    if (!bunk) {
      logger.warn(`Creation failed: Bunk ${bunkId} not found or not owned by Admin ${req.user.id}`);
      return res.status(404).json({ message: "Bunk not found or not owned by admin" });
    }

    const slot = await Slot.create({ bunkId, time });
    logger.info(`Slot created: ${slot._id} for Bunk ${bunkId} by Admin ${req.user.id}`);
    res.status(201).json({ message: "Slot created", slot });
  } catch (err) {
    logger.error(`Error creating slot for Bunk ${bunkId} by Admin ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};

// Get slots for a bunk (admin only)
exports.getSlotsByBunk = async (req, res) => {
  try {
    const { bunkId } = req.params;
    logger.info(`Admin ${req.user.id} fetching slots for Bunk ${bunkId}`);
    const bunk = await Bunk.findOne({ _id: bunkId });
    if (!bunk) return res.status(404).json({ message: "Bunk not found or not owned by admin" });
    logger.info(`Bunk ${bunkId} found for Admin ${req.user.id}`);

    const slots = await Slot.find({ bunkId }).populate("bookedBy", "name email");
    res.json({ slots, numOfSlots: slots.length,bunk });
  } catch (err) {
    logger.error(`Error fetching slots for Bunk ${bunkId} by Admin ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};





// Update slot status (admin only)
exports.updateSlot = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    logger.info(`Admin ${req.user.id} updating slot ${id} to status ${status}`);

    const slot = await Slot.findById(id).populate("bunkId");
    if (!slot) return res.status(404).json({ message: "Slot not found" });
    logger.info(`Slot ${id} found for Admin ${req.user.id}`);

    // check ownership
    if (String(slot.bunkId.adminId) !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to update this slot" });
    }

    slot.status = status || slot.status;
    await slot.save();

    logger.info(`Slot updated: Slot ${id} updated to status ${status} by Admin ${req.user.id}`);
    res.json({ message: "Slot updated", slot });
  } catch (err) {
    logger.error(`Error updating slot ${id} by Admin ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};

// Delete slot
exports.deleteSlot = async (req, res) => {
  try {
    const { id } = req.params;
    logger.info(`Admin ${req.user.id} deleting slot: ${id}`);
    const slot = await Slot.findById(id).populate("bunkId");

    if (!slot) {
      logger.warn(`Deletion failed: Slot ${id} not found`);
      return res.status(404).json({ message: "Slot not found" });
    }
    if (String(slot.bunkId.adminId) !== req.user.id) {
      logger.warn(`Deletion failed: Admin ${req.user.id} not authorized to delete Slot ${id}`);
      return res.status(403).json({ message: "Not authorized" });
    }

    await slot.deleteOne();
    logger.info(`Slot deleted: Slot ${id} by Admin ${req.user.id}`);
    res.json({ message: "Slot deleted" });
  } catch (err) {
    logger.error(`Error deleting slot ${id} by Admin ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};
