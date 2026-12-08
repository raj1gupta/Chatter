import mongoose from "mongoose";
import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import { io } from "../socket/socket.js";

export const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
      });
    }

    const newMessage = new Message({
      conversationId: conversation._id,
      senderId,
      receiverId,
      message,
    });

    await Promise.all([
      newMessage.save(),
      Conversation.updateOne(
        { _id: conversation._id },
        { $currentDate: { updatedAt: true } }
      ),
    ]);

    // SOCKET IO FUNCTIONALITY
    io.to(receiverId.toString()).emit("newMessage", newMessage);

    res.status(201).json(newMessage);
  } catch (error) {
    console.error("Error in sendMessage controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { id: userToChatId } = req.params;
    const senderId = req.user._id;
    const { before } = req.query;

    if (before && !mongoose.Types.ObjectId.isValid(before)) {
      return res.status(400).json({ error: "Invalid cursor" });
    }

    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 50) : 30;

    const conversation = await Conversation.findOne({
      participants: { $all: [senderId, userToChatId] },
    })
      .select("_id")
      .lean();

    if (!conversation) return res.status(200).json({ messages: [], hasMore: false });

    const results = await Message.find({
      conversationId: conversation._id,
      ...(before && { _id: { $lt: before } }),
    })
      .sort({ _id: -1 })
      .limit(limit + 1)
      .lean();

    const hasMore = results.length > limit;
    const messages = hasMore ? results.slice(0, limit) : results;
    messages.reverse();

    res.status(200).json({ messages, hasMore });
  } catch (error) {
    console.error("Error in getMessages controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};
