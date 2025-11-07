// controllers/bunkController.js
const Bunk = require("../models/Bunk");
const Slot = require("../models/Slot");
const logger = require("../utils/logger");

// Create a new bunk
exports.createBunk = async (req, res) => {
  try {
    const { name, address, location, contact, chargers, pricing } = req.body;
    logger.info(`Admin ${req.user.id} creating new bunk: ${name}`);

    const bunk = await Bunk.create({
      adminId: req.user.id,
      name,
      address,
      location,
      contact,
      chargers,
      pricing
    });
    logger.info(`Bunk created: ${bunk._id} by Admin ${req.user.id}`);
    res.status(201).json({ message: "Bunk created", bunk });
  } catch (err) {
    logger.error(`Error creating bunk for Admin ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};

// Get all bunks for logged-in admin
// exports.getMyBunks = async (req, res) => {
//   try {
//     const bunks = await Bunk.find({ adminId: req.user.id });
//     res.json({ bunks });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };

exports.getMyBunks = async (req, res) => {
  try {
    // find all bunks for this admin
    const bunks = await Bunk.find({ adminId: req.user.id });
    logger.info(`Found ${bunks.length} bunks for Admin ${req.user.id}`);

    // add slots info to each bunk
    const bunksWithSlots = await Promise.all(
      bunks.map(async (bunk) => {
        const slots = await Slot.find({ bunkId: bunk._id });
        const availableSlots = slots.filter((s) => s.status==='available').length;

        return {
          ...bunk.toObject(), // convert Mongoose doc to plain object
          slotsCount: slots.length,
          // slots: slots,
          availableSlots,
        };
      })
    );
    logger.info(`Fetched bunks for Admin ${req.user.id}`);
    res.json({ bunks: bunksWithSlots });
  } catch (err) {
    logger.error(`Error fetching bunks for Admin ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};

// // GET /api/bunks
// exports.getMyBunks = async (req, res) => {
//   try {
//     const bunks = await Bunk.find({ adminId: req.user.id }).populate("slots");
//     res.json(bunks);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };


// Update bunk
exports.updateBunk = async (req, res) => {
  try {
    const { id } = req.params;
    logger.info(`Admin ${req.user.id} updating bunk: ${id}`);
    const bunk = await Bunk.findOneAndUpdate(
      { _id: id, adminId: req.user.id },
      req.body,
      { new: true }
    );

    if (!bunk) {
      logger.warn(`Update failed: Bunk ${id} not found`);
      return res.status(404).json({ message: "Bunk not found" });
    }

    logger.info(`Bunk updated: ${bunk._id} by Admin ${req.user.id}`);
    res.json({ message: "Bunk updated", bunk });
  } catch (err) {
    logger.error(`Error updating bunk ${id} for Admin ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};

// Delete bunk
exports.deleteBunk = async (req, res) => {
  try {
    const { id } = req.params;
    logger.info(`Admin ${req.user.id} deleting bunk: ${id}`);
    const bunk = await Bunk.findOneAndDelete({ _id: id, adminId: req.user.id });

    if (!bunk) {
      logger.warn(`Delete failed: Bunk ${id} not found`);
      return res.status(404).json({ message: "Bunk not found" });
    }
    logger.info(`Bunk deleted: ${bunk._id} by Admin ${req.user.id}`);

    res.json({ message: "Bunk deleted" });
  } catch (err) {
    logger.error(`Error deleting bunk ${id} for Admin ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};


// Search nearby bunks by user location
exports.searchNearbyBunks = async (req, res) => {
  try {
    const { lat, lng, radius = 5000 } = req.query; // radius in meters
    logger.info(`Searching nearby bunks for User ${req.user.id} at (${lat}, ${lng}) within ${radius}m`);
    console.log('Searching nearby bunks for:', lat, lng, radius);

    const bunks = await Bunk.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseInt(radius) // e.g. 5000 = 5km
        }
      }
    });
    console.log('Found bunks:', bunks.length);
    logger.info(`Found ${bunks.length} bunks near User ${req.user.id}`);
    res.json({ bunks });
  } catch (err) {
    logger.error(`Error searching nearby bunks for User ${req.user.id}: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};
