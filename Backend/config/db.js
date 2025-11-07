const mongoose = require('mongoose');
require('dotenv').config();

let isConnected = false;

const connectDB = async () => {
  if (isConnected) return mongoose.connection;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    // keep options minimal; Mongoose 8 uses sensible defaults
    autoIndex: true,
  });

  isConnected = true;
  console.log('🗄️  Connected to MongoDB');
  return mongoose.connection;
};

const disconnectDB = async () => {
  if (!isConnected) return;
  await mongoose.disconnect();
  isConnected = false;
};

module.exports = { connectDB, disconnectDB };