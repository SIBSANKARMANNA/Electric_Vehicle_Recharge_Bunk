const { connectDB } = require('./config/db');
const http = require("http");
const app = require("./app"); // Express app
const { Server } = require("socket.io");

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // later restrict to frontend origin
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});
connectDB(); // Connect to MongoDB
// Socket.io middleware for connection
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Make io accessible in controllers
app.set("io", io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on ${PORT}`));

