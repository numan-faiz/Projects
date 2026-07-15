"use client";

interface ChatItem {
  id: number;
  title: string;
  created_at: string;
}

interface SidebarProps {
  chats: ChatItem[];
  activeChatId: number | null;
  onSelectChat: (id: number) => void;
  onNewChat: () => void;
  onDeleteChat: (id: number) => void;
  username: string;
  onLogout: () => void;
}

export default function Sidebar({
  chats, activeChatId, onSelectChat, onNewChat, onDeleteChat, username, onLogout,
}: SidebarProps) {
  return (
    <aside className="flex h-full w-64 flex-col border-r border-white/5 bg-[#0d0d14] text-sm">
      {/* Brand */}
      <div className="border-b border-white/5 p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
          </div>
          <span className="font-semibold text-white">Nova Chat</span>
        </div>
      </div>

      {/* New Chat */}
      <div className="p-3">
        <button
          onClick={onNewChat}
          className="flex w-full items-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-600/10 border border-white/5 px-3.5 py-2.5 text-sm font-medium text-white transition-all hover:from-blue-500/20 hover:to-purple-600/20 hover:border-purple-500/30"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Chat
        </button>
      </div>

      {/* Chat list */}
      <nav className="flex-1 overflow-y-auto px-2 space-y-0.5">
        {chats.length === 0 && (
          <p className="px-3 py-4 text-center text-xs text-gray-600">No chats yet</p>
        )}
        {chats.map((chat) => (
          <div key={chat.id} className="group relative">
            <button
              onClick={() => onSelectChat(chat.id)}
              className={`w-full truncate rounded-lg px-3 py-2.5 text-left text-sm transition-all ${
                activeChatId === chat.id
                  ? "bg-gradient-to-r from-blue-500/15 to-purple-600/15 text-white font-medium"
                  : "text-gray-400 hover:bg-white/5 hover:text-gray-200"
              }`}
            >
              {chat.title}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDeleteChat(chat.id); }}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-600 opacity-0 transition-all group-hover:opacity-100 hover:text-red-400 hover:bg-red-400/10"
              title="Delete chat"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
              </svg>
            </button>
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-white/5 p-3">
        <div className="mb-1 flex items-center gap-2 px-1">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-xs font-bold text-white">
            {username.charAt(0).toUpperCase()}
          </div>
          <span className="truncate text-sm text-gray-300">{username}</span>
        </div>
        <button
          onClick={onLogout}
          className="mt-2 w-full rounded-lg py-2 text-left text-sm text-gray-500 hover:bg-red-500/10 hover:text-red-400 transition-all px-3"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
