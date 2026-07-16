"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import * as api from "@/lib/api";
import Sidebar from "@/components/Sidebar";
import ChatWindow from "@/components/ChatWindow";

interface ChatItem {
  id: number;
  title: string;
  created_at: string;
}

interface Message {
  id: number;
  role: string;
  content: string;
  created_at: string;
}

export default function ChatPage() {
  const router = useRouter();
  const { token, user, logout, isLoading: authLoading } = useAuth();

  const [chats, setChats] = useState<ChatItem[]>([]);
  const [activeChatId, setActiveChatId] = useState<number | null>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("activeChatId");
      return saved ? parseInt(saved, 10) : null;
    }
    return null;
  });
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Redirect if not authenticated.
  useEffect(() => {
    if (!authLoading && !token) {
      router.replace("/login");
    }
  }, [authLoading, token, router]);

  // Persist active chat ID to localStorage whenever it changes.
  const setActiveAndPersist = useCallback((id: number | null) => {
    setActiveChatId(id);
    if (id) {
      localStorage.setItem("activeChatId", String(id));
    } else {
      localStorage.removeItem("activeChatId");
    }
  }, []);

  // Load sidebar chat list.
  const refreshChats = useCallback(async () => {
    try {
      const data = await api.listChats();
      setChats(data);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    if (token) refreshChats();
  }, [token, refreshChats]);

  // Restore messages for the persisted active chat on mount.
  useEffect(() => {
    if (activeChatId && token) {
      api.getMessages(activeChatId)
        .then(setMessages)
        .catch(() => setMessages([]));
    }
  }, [activeChatId, token]);

  // Load messages when a chat is selected.
  const selectChat = useCallback(async (id: number) => {
    setActiveAndPersist(id);
    setSidebarOpen(false);
    try {
      const data = await api.getMessages(id);
      setMessages(data);
    } catch {
      setMessages([]);
    }
  }, [setActiveAndPersist]);

  // Start a fresh chat.
  const newChat = useCallback(() => {
    setActiveAndPersist(null);
    setMessages([]);
    setSidebarOpen(false);
  }, [setActiveAndPersist]);

  // Send a message.
  const handleSend = useCallback(
    async (content: string) => {
      if (!content.trim()) return;
      setIsSending(true);

      try {
        let chatId = activeChatId;

        if (!chatId) {
          const newChatData = await api.createChat();
          chatId = newChatData.id;
          setActiveAndPersist(chatId);
          await refreshChats();
        }

        await api.sendMessage(chatId, content);

        const updatedMessages = await api.getMessages(chatId);
        setMessages(updatedMessages);

        await refreshChats();
      } catch (err) {
        console.error("Failed to send message:", err);
      } finally {
        setIsSending(false);
      }
    },
    [activeChatId, refreshChats, setActiveAndPersist]
  );

  const handleDeleteChat = useCallback(
    async (id: number) => {
      try {
        await api.deleteChat(id);
        await refreshChats();
        if (activeChatId === id) {
          setActiveAndPersist(null);
          setMessages([]);
        }
      } catch {
        // silently fail
      }
    },
    [activeChatId, refreshChats, setActiveAndPersist]
  );

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0f]">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!token) return null;

  return (
    <div className="flex h-screen">
      <button
        className="fixed left-4 top-3 z-50 rounded-lg bg-[#18181b] border border-white/10 p-2 md:hidden"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div
        className={`fixed inset-y-0 left-0 z-40 transform transition-transform md:relative md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar
          chats={chats}
          activeChatId={activeChatId}
          onSelectChat={selectChat}
          onNewChat={newChat}
          onDeleteChat={handleDeleteChat}
          username={user?.username || ""}
          onLogout={handleLogout}
        />
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="flex-1 flex flex-col min-w-0">
        <ChatWindow messages={messages} isLoading={isSending} onSend={handleSend} />
      </main>
    </div>
  );
}
