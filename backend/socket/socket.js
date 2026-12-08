import { Server } from "socket.io";
import http from "http";
import express from "express";
import { parseCookie } from "cookie";
import jwt from "jsonwebtoken";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

export const getReceiverSocketId = (receiverId) => {
  return userSocketMap[receiverId];
};

const userSocketMap = {}; // {userId: socketId}

io.use((socket, next) => {
  try {
    const rawCookie = socket.handshake.headers.cookie;
    if (!rawCookie) {
      return next(new Error("Unauthorized - No Cookie Provided"));
    }

    const cookies = parseCookie(rawCookie);
    const token = cookies.jwt;
    if (!token) {
      return next(new Error("Unauthorized - No Token Provided"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) {
      return next(new Error("Unauthorized - Invalid Token"));
    }

    socket.userId = decoded.userId;
    next();
  } catch {
    next(new Error("Unauthorized - Invalid Token"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.userId;
  console.log("a user connected", socket.id, "with userId:", userId);
  
  if (userId && userId !== "undefined") {
    userSocketMap[userId] = socket.id;
  }
  console.log("current userSocketMap:", userSocketMap);

  // io.emit() is used to send events to all the connected clients
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    console.log("user disconnected", socket.id, "with userId:", userId);
    if (userId) {
      delete userSocketMap[userId];
    }
    console.log("current userSocketMap after disconnect:", userSocketMap);
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { app, io, server };
