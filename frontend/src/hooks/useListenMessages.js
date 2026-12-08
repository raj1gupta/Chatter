import { useEffect } from "react";
import { useSocketContext } from "../context/SocketContext";
import useConversation from "../zustand/useConversation";
import toast from "react-hot-toast";

const useListenMessages = () => {
    const { socket } = useSocketContext();
    const { setMessages, selectedConversation, addUnreadMessage } = useConversation();

    useEffect(() => {
        const handleNewMessage = (newMessage) => {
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
    }, [socket, setMessages, selectedConversation?._id, addUnreadMessage]);
};

export default useListenMessages;
