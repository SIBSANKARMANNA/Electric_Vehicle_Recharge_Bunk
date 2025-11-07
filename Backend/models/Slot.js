// models/Slot.js
const mongoose = require("mongoose");

const slotSchema = new mongoose.Schema(
  {
    bunkId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bunk",
      required: true
    },
    time: { type: Date, required: true },
    status: {
      type: String,
      enum: ["available", "booked", "in-progress", "completed"],
      default: "available"
    },
    bookedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Slot", slotSchema);
