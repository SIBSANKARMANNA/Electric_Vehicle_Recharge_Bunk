// models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    mobile: { type: String },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    vehicle: {
      model: { type: String },
      number: { type: String }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
