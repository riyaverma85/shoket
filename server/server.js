const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();

// Global error handlers to prevent crashes
process.on("uncaughtException", (err) => {
  console.error("🔥 CRITICAL ERROR (Uncaught Exception):", err);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("🔥 CRITICAL ERROR (Unhandled Rejection):", reason);
});


// Middleware
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

// Socket.io initialization
const io = new Server(server, {
  cors: {
    origin: "*", // Allowing all for now to fix connection issues
    methods: ["GET", "POST"],
  },
  transports: ['websocket', 'polling']
});

io.on("connection", (socket) => {
  console.log(`🟢 User Connected: ${socket.id}`);

  socket.on("send_message", (data) => {
    // Basic data validation
    if (!data || !data.text) {
      console.log("⚠️ Invalid data received:", data);
      return;
    }

    const messageData = {
      ...data,
      id: Date.now() + Math.random(),
      senderId: socket.id,
      timestamp: new Date().toISOString(),
    };
    
    console.log(`📩 Message from ${socket.id}: ${data.text}`);
    io.emit("receive_message", messageData);

    // Simple Auto-Reply Bot for testing
    setTimeout(() => {
      const botReply = {
        id: Date.now() + Math.random(),
        text: `Bot: Hello! I received your message: "${data.text}"`,
        senderId: "SERVER_BOT",
        timestamp: new Date().toISOString(),
      };
      socket.emit("receive_message", botReply); // Send only to the sender for demo
    }, 1000);
  });

  socket.on("disconnect", () => {
    console.log(`🔴 User Disconnected: ${socket.id}`);
  });
});

app.get("/", (req, res) => {
  res.send("<h1>Socket Server is Running Successfully!</h1>");
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log("\n-------------------------------------------");
  console.log(`Server is running on port ${PORT}`);
  console.log("-------------------------------------------\n");
});