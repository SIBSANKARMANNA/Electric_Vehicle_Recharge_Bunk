const User = require("../models/User"); // import User model
const logger = require("../utils/logger");


// ✅ GET profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password"); // exclude password
    logger.info(`Fetching profile for User ${req.user.id}`);
    if (!user) {
      logger.warn(`Profile not found for User ${req.user.id}`);
      return res.status(404).json({ message: "User not found" });
    }

    logger.info(`Profile fetched successfully for User ${req.user.id}`);
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile || "",
      role: user.role,
      vehicle: user.vehicle || ""
    });
  } catch (err) {
    logger.error(`Error fetching profile for User ${req.user.id}: ${err.message}`);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ✅ UPDATE profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, mobile, vehicle } = req.body;
    logger.info(`Updating profile for User ${req.user.id}`);

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { name, email, mobile, vehicle },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      logger.warn(`Update failed: User ${req.user.id} not found`);
      return res.status(404).json({ message: "User not found" });
    }

    logger.info(`Profile updated successfully for User ${req.user.id}`);
    res.json({
      message: "Profile updated successfully",
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        mobile: updatedUser.mobile || "",
        role: updatedUser.role,
        vehicle: updatedUser.vehicle || ""
      }
    });
  } catch (err) {
    logger.error(`Error updating profile for User ${req.user.id}: ${err.message}`);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};