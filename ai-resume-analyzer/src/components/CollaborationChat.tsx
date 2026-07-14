import React, { useState } from "react";
import { ChatMessage, AppLanguage } from "../types";
import { Send, Users, MessageSquare } from "lucide-react";

interface Props {
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  language: AppLanguage;
  t: Record<string, string>;
}

export default function CollaborationChat({ messages, onSendMessage, language, t }: Props) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || loading) return;

    setLoading(true);
    try {
      await onSendMessage(text);
      setText("");
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col h-[400px]" id="collaboration-chat-panel">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-xl">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-600" />
          <h3 className="font-semibold text-slate-800 text-sm md:text-base">
            {t.chatTitle}
          </h3>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs rounded-full font-medium">
          <Users className="w-3.5 h-3.5" />
          <span>Active Team</span>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className="flex gap-3 items-start">
            <img
              src={msg.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150"}
              alt={msg.userName}
              className="w-8 h-8 rounded-full border border-slate-100 object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1 bg-slate-50 rounded-xl p-3 text-sm">
              <div className="flex items-baseline justify-between mb-1 gap-2 flex-wrap">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-semibold text-slate-900 text-xs md:text-sm">{msg.userName}</span>
                  <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded-full font-medium">
                    {msg.userRole}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-slate-600 text-xs md:text-sm whitespace-pre-line leading-relaxed">{msg.text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Input area */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-slate-100 flex gap-2 bg-slate-50/20 rounded-b-xl">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.placeholderChat}
          className="flex-1 px-3.5 py-2 text-xs md:text-sm bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
        />
        <button
          type="submit"
          disabled={!text.trim() || loading}
          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg transition-colors flex items-center justify-center gap-1.5 font-medium cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span className="hidden md:inline text-xs">{t.send}</span>
        </button>
      </form>
    </div>
  );
}
