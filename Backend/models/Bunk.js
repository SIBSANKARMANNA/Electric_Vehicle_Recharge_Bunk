// models/Bunk.js
const mongoose = require("mongoose");

const bunkSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    name: { type: String, required: true },
    address: { type: String, required: true },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point"
      },
      coordinates: {
        type: [Number], // [lng, lat]
        required: true
      }
    },
    contact: { type: String },
    chargers: { type: Number, default: 1 },
    pricing: { type: Number, default: 0 }
  },
  { timestamps: true }
);

// enable geospatial search
bunkSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Bunk", bunkSchema);
