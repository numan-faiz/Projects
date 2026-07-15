"use client";

import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";

interface Message {
  id: number;
  role: string;
  content: string;
  created_at: string;
}

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onSend: (content: string) => void;
}

export default function ChatWindow({ messages, isLoading, onSend }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#0a0a0f] via-[#0d0d17] to-[#0a0a0f]">
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto max-w-3xl">
          {messages.length === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center mt-24 text-center">
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-white/5">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="url(#paint0)" strokeWidth="1.5" strokeLinecap="round">
                  <defs>
                    <linearGradient id="paint0" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                  </defs>
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
              </div>
              <h2 className="mb-1 text-2xl font-bold tracking-tight text-white">Nova Chat</h2>
              <p className="mb-2 text-sm text-gray-500">AI that remembers every conversation</p>
              <div className="flex gap-2 text-xs text-gray-600">
                <span className="rounded-full border border-white/5 bg-white/[0.02] px-3 py-1">Persistent memory</span>
                <span className="rounded-full border border-white/5 bg-white/[0.02] px-3 py-1">Fast responses</span>
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <MessageBubble key={msg.id} role={msg.role} content={msg.content} />
          ))}

          {isLoading && (
            <div className="flex items-start gap-2.5 mb-4">
              <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-blue-500 text-xs font-bold text-white">
                AI
              </div>
              <div className="rounded-2xl rounded-bl-md border border-white/5 bg-[#18181b] px-4 py-3">
                <div className="flex gap-1.5">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-purple-400 [animation-delay:0ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-purple-400 [animation-delay:150ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-purple-400 [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      <ChatInput onSend={onSend} disabled={isLoading} />
    </div>
  );
}
