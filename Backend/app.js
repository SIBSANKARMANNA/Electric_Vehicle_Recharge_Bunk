const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const authRoutes = require("./routes/authRoutes");
const logger = require("./utils/logger");


const { notFound, errorHandler } = require('./middleware/errorHandler');
const profileRoutes = require("./routes/profileRoutes");
const bunkRoutes = require("./routes/bunkRoutes");
const slotRoutes = require("./routes/slotRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
// const reportRoutes = require("./routes/reportRoutes");


const app = express();

// Security & basics
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
// log HTTP requests
app.use(morgan("combined", { stream: { write: msg => logger.info(msg.trim()) } }));

app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Mount API
app.use("/api/auth", authRoutes);
app.use("/api/bunks", bunkRoutes);
app.use("/api/slots", slotRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/profile", profileRoutes);



// Example of custom logging
logger.info("🚀 Server started successfully");


// Health root (optional)
app.get('/', (req, res) => {
  res.json({ ok: true, service: 'EVRBS API', time: new Date().toISOString() });
});

// 404 & error handlers
app.use(notFound);
app.use(errorHandler);

module.exports = app;