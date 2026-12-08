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
                setMessages(data);
            } catch (error) {
                toast.error(error.response?.data?.error || error.message);
            } finally {
                setLoading(false);
            }
        };

        getMessages();
    }, [selectedConversation?._id, setMessages]);

    useEffect(() => {
        setTimeout(() => {
            lastMessageRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    }, [messages]);

    // Socket message listening moved to useListenMessages hook globally

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage) return;
        try {
            const { data } = await api.post(`/api/messages/send/${selectedConversation._id}`, {
                message: newMessage
            });

            setMessages([...messages, data]);
            setNewMessage("");
        } catch (error) {
            toast.error(error.response?.data?.error || error.message);
        }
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
                
                {!loading && messages.length > 0 && messages.map((m) => {
                    const fromMe = m.senderId === authUser._id;
                    const time = format(new Date(m.createdAt), "HH:mm");
                    return (
                        <div key={m._id} ref={lastMessageRef} style={{ display: "flex", justifyContent: fromMe ? "flex-end" : "flex-start", width: "100%" }}>
                            <div
                                className="message-bubble"
                                style={{
                                    background: fromMe ? "var(--bubble-sent)" : "var(--bubble-received)",
                                    borderRadius: fromMe ? "20px 20px 0 20px" : "20px 20px 20px 0"
                                }}
                            >
                                {m.message}
                                <div style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.5)", marginTop: "5px", textAlign: "right" }}>
                                    {time}
                                </div>
                            </div>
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
