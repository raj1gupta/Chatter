import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

async function migrateMessages() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set");
  }

  await mongoose.connect(process.env.MONGODB_URI);

  try {
    const db = mongoose.connection.db;
    const conversationsCol = db.collection("conversations");
    const messagesCol = db.collection("messages");

    const conversations = await conversationsCol.find({}).toArray();
    let totalUpdated = 0;

    for (const conversation of conversations) {
      const participants = conversation.participants;
      if (!Array.isArray(participants) || participants.length < 2) {
        continue;
      }

      const [a, b] = participants;
      const result = await messagesCol.updateMany(
        {
          conversationId: { $exists: false },
          $or: [
            { senderId: a, receiverId: b },
            { senderId: b, receiverId: a },
          ],
        },
        {
          $set: { conversationId: conversation._id },
        }
      );

      totalUpdated += result.modifiedCount;
      console.log(`Conversation ${conversation._id}: updated ${result.modifiedCount} messages`);
    }

    const remaining = await messagesCol.countDocuments({ conversationId: { $exists: false } });
    console.log(`Total messages updated: ${totalUpdated}`);
    console.log(`Messages still without conversationId: ${remaining}`);
  } finally {
    await mongoose.disconnect();
  }
}

migrateMessages().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
