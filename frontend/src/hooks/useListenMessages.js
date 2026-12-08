import { useEffect } from "react";
import { useSocketContext } from "../context/SocketContext";
import { useAuthContext } from "../context/AuthContext";
import useConversation from "../zustand/useConversation";
import toast from "react-hot-toast";
import { playNotificationSound } from "../utils/notificationSound";

const useListenMessages = () => {
    const { socket } = useSocketContext();
    const { authUser } = useAuthContext();
    const { setMessages, selectedConversation, addUnreadMessage } = useConversation();

    useEffect(() => {
        const handleNewMessage = (newMessage) => {
            const isFromMe = newMessage.senderId === authUser?._id;
            const isOtherConversation = newMessage.senderId !== selectedConversation?._id;
            const isTabUnfocused = document.hidden || !document.hasFocus();

            if (!isFromMe && (isTabUnfocused || isOtherConversation)) {
                playNotificationSound();
            }

            if (newMessage.senderId === selectedConversation?._id) {
                setMessages((prev) => [...prev, newMessage]);
            } else {
                addUnreadMessage(newMessage.senderId);
                toast('New message received', { icon: '💬' });
            }
        };

        socket?.on("newMessage", handleNewMessage);

        return () => {
            socket?.off("newMessage", handleNewMessage);
        };
    }, [socket, authUser?._id, setMessages, selectedConversation?._id, addUnreadMessage]);
};

export default useListenMessages;
