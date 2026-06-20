import { useEffect } from "react";
import { useSocketContext } from "../context/SocketContext";
import useConversation from "../zustand/useConversation";
import toast from "react-hot-toast";

const useListenMessages = () => {
    const { socket } = useSocketContext();
    const { setMessages, selectedConversation, addUnreadMessage } = useConversation();

    useEffect(() => {
        console.log("useListenMessages: Registering socket event 'newMessage'. Socket connected:", socket?.connected);
        
        const handleNewMessage = (newMessage) => {
            console.log("useListenMessages: Received 'newMessage' event on client:", newMessage);
            if (newMessage.senderId === selectedConversation?._id) {
                setMessages((prev) => [...prev, newMessage]);
            } else {
                addUnreadMessage(newMessage.senderId);
                toast('New message received', { icon: '💬' });
            }
        };

        socket?.on("newMessage", handleNewMessage);

        return () => {
            console.log("useListenMessages: Cleaning up 'newMessage' listener");
            socket?.off("newMessage", handleNewMessage);
        };
    }, [socket, setMessages, selectedConversation?._id, addUnreadMessage]);
};

export default useListenMessages;
