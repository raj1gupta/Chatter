import { create } from "zustand";

const useConversation = create((set) => ({
  selectedConversation: null,
  setSelectedConversation: (selectedConversation) => set({ selectedConversation }),
  messages: [],
  setMessages: (messages) => set((state) => ({ 
    messages: typeof messages === "function" ? messages(state.messages) : messages 
  })),
  unreadMessages: {},
  addUnreadMessage: (senderId) => set((state) => ({
    unreadMessages: {
      ...state.unreadMessages,
      [senderId]: (state.unreadMessages[senderId] || 0) + 1
    }
  })),
  clearUnreadMessages: (senderId) => set((state) => ({
    unreadMessages: {
      ...state.unreadMessages,
      [senderId]: 0
    }
  }))
}));

export default useConversation;
