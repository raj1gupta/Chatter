import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import useConversation from "../zustand/useConversation";
import { useSocketContext } from "../context/SocketContext";
import useLogout from "../hooks/useLogout";
import { useAuthContext } from "../context/AuthContext";
import api from "../lib/api";
import { FiLogOut, FiSearch, FiVolume2, FiVolumeX } from "react-icons/fi";
import { isSoundMuted, setSoundMuted } from "../utils/notificationSound";

const Sidebar = () => {
  const [search, setSearch] = useState("");
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [muted, setMuted] = useState(() => isSoundMuted());

  const { selectedConversation, setSelectedConversation, unreadMessages, clearUnreadMessages } = useConversation();
  const { onlineUsers } = useSocketContext();
  const { logout } = useLogout();
  const { authUser } = useAuthContext();

  useEffect(() => {
    const getConversations = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/api/users");
        setConversations(data);
      } catch (error) {
        toast.error(error.response?.data?.error || error.message);
      } finally {
        setLoading(false);
      }
    };
    getConversations();
  }, []);

  const filteredConversations = conversations.filter((c) =>
    c.fullName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`sidebar-container ${selectedConversation ? 'mobile-hidden' : ''}`}>
      {/* Header */}
      <div style={{ padding: "20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: "600" }}>Messages</h2>
        <FiSearch size={20} color="var(--text-secondary)" />
      </div>

      {/* Recents or Search */}
      <div style={{ padding: "0 20px 10px 20px" }}>
        <input 
          type="text" 
          placeholder="Search..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "100%", padding: "10px", borderRadius: "10px", background: "var(--bg-darker)", color: "white" }}
        />
      </div>

      {/* Contacts */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {filteredConversations.map((c) => {
          const isSelected = selectedConversation?._id === c._id;
          const isOnline = onlineUsers.includes(c._id);
          const unreadCount = unreadMessages[c._id] || 0;
          return (
            <div 
              key={c._id}
              onClick={() => {
                setSelectedConversation(c);
                clearUnreadMessages(c._id);
              }}
              style={{
                display: "flex", alignItems: "center", padding: "15px 20px", cursor: "pointer",
                background: isSelected ? "var(--bg-darker)" : "transparent",
                transition: "background 0.2s"
              }}
              onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
              onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}
            >
              <div style={{ position: "relative" }}>
                <img src={c.profilePic} alt={c.fullName} style={{ width: "45px", height: "45px", borderRadius: "50%" }} />
                {isOnline && (
                  <div style={{ position: "absolute", bottom: "0", right: "0", width: "12px", height: "12px", background: "#4ade80", borderRadius: "50%", border: "2px solid var(--bg-dark)" }}></div>
                )}
              </div>
              <div style={{ marginLeft: "15px", flex: 1, minWidth: 0 }}>
                <h3 className="truncate-text" style={{ fontSize: "1rem", fontWeight: "500", marginBottom: "3px" }}>{c.fullName}</h3>
              </div>
              {unreadCount > 0 && (
                <div style={{ background: "var(--accent-color)", color: "white", borderRadius: "50%", padding: "2px 8px", fontSize: "0.8rem", fontWeight: "bold" }}>
                  {unreadCount}
                </div>
              )}
            </div>
          );
        })}
        {loading && <div style={{ textAlign: "center", padding: "20px", color: "var(--text-secondary)" }}>Loading...</div>}
      </div>

      <div style={{ padding: "15px 20px", borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", flexDirection: "column", gap: "15px" }}>
        {authUser && (
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <img src={authUser.profilePic} alt={authUser.fullName} style={{ width: "35px", height: "35px", borderRadius: "50%" }} />
            <div style={{ overflow: "hidden" }}>
              <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.2 }}>Logged in as</p>
              <h4 style={{ fontSize: "0.9rem", fontWeight: "600", color: "white", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{authUser.fullName}</h4>
            </div>
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button onClick={logout} style={{ display: "flex", alignItems: "center", color: "var(--text-secondary)", gap: "10px", background: "none", border: "none", cursor: "pointer", padding: 0 }}>
            <FiLogOut size={20} />
            <span>Logout</span>
          </button>
          <button
            onClick={() => {
              const next = !muted;
              setMuted(next);
              setSoundMuted(next);
            }}
            title={muted ? "Unmute notifications" : "Mute notifications"}
            aria-label={muted ? "Unmute notifications" : "Mute notifications"}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-secondary)", background: "none", border: "none", cursor: "pointer", padding: "6px" }}
          >
            {muted ? <FiVolumeX size={20} /> : <FiVolume2 size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
