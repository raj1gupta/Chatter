import "dotenv/config";
import { Server } from "socket.io";
import http from "http";
import express from "express";
import { parseCookie } from "cookie";
import jwt from "jsonwebtoken";

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [CLIENT_URL],
    methods: ["GET", "POST"],
    credentials: true
  }
});

const onlineUsers = new Map(); // Map<userId, connectionCount>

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

  socket.join(userId);
  onlineUsers.set(userId, (onlineUsers.get(userId) || 0) + 1);

  // io.emit() is used to send events to all the connected clients
  io.emit("getOnlineUsers", Array.from(onlineUsers.keys()));

  socket.on("disconnect", () => {
    console.log("user disconnected", socket.id, "with userId:", userId);
    const count = onlineUsers.get(userId) || 0;
    if (count <= 1) {
      onlineUsers.delete(userId);
    } else {
      onlineUsers.set(userId, count - 1);
    }
    io.emit("getOnlineUsers", Array.from(onlineUsers.keys()));
  });
});

export { app, io, server };
