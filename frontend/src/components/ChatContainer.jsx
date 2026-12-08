import { useEffect, useRef, useState } from "react";
import useConversation from "../zustand/useConversation";
import { useAuthContext } from "../context/AuthContext";
import { useSocketContext } from "../context/SocketContext";
import toast from "react-hot-toast";
import api from "../lib/api";
import { FiSend } from "react-icons/fi";
import { format } from "date-fns";

const ChatContainer = () => {
    const { selectedConversation, messages, setMessages, setSelectedConversation } = useConversation();
    const { authUser } = useAuthContext();
    const { socket } = useSocketContext();
    const [loading, setLoading] = useState(false);
    const [newMessage, setNewMessage] = useState("");
    const lastMessageRef = useRef();

    useEffect(() => {
        // Unmount
        return () => setSelectedConversation(null);
    }, [setSelectedConversation]);

    useEffect(() => {
        const getMessages = async () => {
            if (!selectedConversation) return;
            setLoading(true);
            try {
                const { data } = await api.get(`/api/messages/${selectedConversation._id}`);
                setMessages(data.messages);
            } catch (error) {
                toast.error(error.response?.data?.error || error.message);
            } finally {
                setLoading(false);
            }
        };

        getMessages();
    }, [selectedConversation?._id, setMessages]);

    useEffect(() => {
        lastMessageRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages.length, loading, selectedConversation?._id]);

    // Socket message listening moved to useListenMessages hook globally

    const deliverMessage = async (tempId, text, receiverId) => {
        try {
            const { data } = await api.post(`/api/messages/send/${receiverId}`, {
                message: text
            });

            setMessages((prev) =>
                prev.map((msg) => (msg._id === tempId ? data : msg))
            );
        } catch (error) {
            setMessages((prev) =>
                prev.map((msg) => (msg._id === tempId ? { ...msg, status: "failed" } : msg))
            );
            toast.error(error.response?.data?.error || error.message);
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        const text = newMessage.trim();
        if (!text) return;

        const tempId = "temp-" + Date.now();
        const tempMessage = {
            _id: tempId,
            senderId: authUser._id,
            message: text,
            createdAt: new Date().toISOString(),
            status: "sending"
        };

        setMessages((prev) => [...prev, tempMessage]);
        setNewMessage("");
        await deliverMessage(tempId, text, selectedConversation._id);
    };

    const retrySendMessage = async (failedMessage) => {
        setMessages((prev) =>
            prev.map((msg) => (msg._id === failedMessage._id ? { ...msg, status: "sending" } : msg))
        );
        await deliverMessage(failedMessage._id, failedMessage.message, selectedConversation._id);
    };

    if (!selectedConversation) {
        return (
            <div className="chat-wrapper mobile-hidden" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-darker)" }}>
                <h2 style={{ color: "var(--text-secondary)", fontSize: "1.2rem" }}>Select a chat to start messaging</h2>
            </div>
        );
    }

    return (
        <div className={`chat-wrapper ${!selectedConversation ? 'mobile-hidden' : ''}`}>
            {/* Header */}
            <div style={{ padding: "20px", display: "flex", alignItems: "center", background: "var(--bg-dark)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <button className="mobile-only-btn" onClick={() => setSelectedConversation(null)}>
                    <span style={{ fontSize: "1.2rem", color: "var(--text-secondary)" }}>←</span>
                </button>
                <img src={selectedConversation.profilePic} alt={selectedConversation.fullName} style={{ width: "40px", height: "40px", borderRadius: "50%", flexShrink: 0 }} />
                <div style={{ marginLeft: "15px", minWidth: 0, flex: 1 }}>
                    <h3 className="truncate-text" style={{ fontSize: "1rem", fontWeight: "600" }}>{selectedConversation.fullName}</h3>
                </div>
            </div>

            {/* Messages */}
            <div className="chat-messages">
                {!loading && messages.length === 0 && (
                    <p style={{ textAlign: "center", color: "var(--text-secondary)", marginTop: "20px" }}>Send a message to start the conversation</p>
                )}
                {loading && <p style={{ textAlign: "center", color: "var(--text-secondary)" }}>Loading messages...</p>}

                {!loading && messages.length > 0 && messages.map((m, index) => {
                    const fromMe = m.senderId === authUser._id;
                    const time = format(new Date(m.createdAt), "HH:mm");
                    const isLast = index === messages.length - 1;
                    return (
                        <div key={m._id} ref={isLast ? lastMessageRef : null} style={{ display: "flex", flexDirection: "column", alignItems: fromMe ? "flex-end" : "flex-start", width: "100%" }}>
                            <div
                                className="message-bubble"
                                style={{
                                    background: fromMe ? "var(--bubble-sent)" : "var(--bubble-received)",
                                    borderRadius: fromMe ? "20px 20px 0 20px" : "20px 20px 20px 0",
                                    opacity: m.status === "sending" ? 0.6 : 1
                                }}
                            >
                                {m.message}
                                <div style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.5)", marginTop: "5px", textAlign: "right" }}>
                                    {time}
                                </div>
                            </div>
                            {m.status === "failed" && (
                                <button
                                    type="button"
                                    onClick={() => retrySendMessage(m)}
                                    style={{ fontSize: "0.75rem", color: "#f87171", marginTop: "4px" }}
                                >
                                    Failed to send. Retry
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Input Form */}
            <form onSubmit={sendMessage} className="chat-input-form">
                <input
                    type="text"
                    placeholder="Message..."
                    className="chat-input"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                />
                <button type="submit" className="chat-send-btn">
                    <FiSend />
                </button>
            </form>
        </div>
    );
};

export default ChatContainer;
