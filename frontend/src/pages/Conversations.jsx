import { useState, useEffect } from 'react';
import api from '../api/axios';

const Icon = ({ d, className = "w-4 h-4" }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={d} /></svg>
);

export default function Conversations() {
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMessages, setShowMessages] = useState(false);

  useEffect(() => {
    api.get('/dashboard/conversations')
      .then(({ data }) => setConversations(data.conversations))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openConversation = async (conv) => {
    setSelected(conv);
    setShowMessages(true);
    const { data } = await api.get(`/dashboard/conversations/${conv.id}/messages`);
    setMessages(data.messages);
  };

  return (
    <div className="p-4 lg:p-8 h-[calc(100vh-4rem)] lg:h-screen flex flex-col font-sans antialiased">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-[26px] lg:text-[32px] font-bold tracking-tight text-slate-900 leading-tight">Conversations</h1>
          <p className="text-slate-500 text-[14px] mt-0.5">{loading ? 'Loading...' : `${conversations.length} conversation${conversations.length !== 1 ? 's' : ''} · All chats handled by your AI`}</p>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 bg-green-50 border border-green-100 text-green-700 text-[11px] font-semibold px-3 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> Live
        </span>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">

        {/* List — mobile pe full width, desktop pe fixed */}
        <div className={`
          ${showMessages ? 'hidden lg:flex' : 'flex'}
          w-full lg:w-[340px] bg-white rounded-[24px] border border-slate-100 shadow-sm
          flex-col overflow-hidden shrink-0
        `}>
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <p className="text-[12px] font-semibold text-slate-900">All Chats</p>
            <span className="text-[11px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-medium">{conversations.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex gap-3 animate-pulse">
                    <div className="w-10 h-10 bg-slate-100 rounded-full shrink-0" />
                    <div className="flex-1 space-y-2 py-1"><div className="h-3 bg-slate-100 rounded w-1/3" /><div className="h-2.5 bg-slate-50 rounded w-3/4" /></div>
                  </div>
                ))}
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <Icon d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" className="w-6 h-6" />
                </div>
                <p className="font-semibold text-slate-900 text-[14px]">No conversations yet</p>
                <p className="text-[12px] text-slate-400 mt-1 leading-relaxed">When a visitor chats on your website,<br />it will appear here.</p>
              </div>
            ) : (
              conversations.map(conv => {
                const isActive = selected?.id === conv.id;
                return (
                  <div
                    key={conv.id}
                    onClick={() => openConversation(conv)}
                    className={`px-4 py-3.5 border-b border-slate-50 cursor-pointer transition-all flex gap-3 ${isActive ? 'bg-slate-900' : 'hover:bg-slate-50'}`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-[13px] font-bold shrink-0 ${isActive ? 'bg-gradient-to-br from-blue-500 to-violet-500' : 'bg-slate-900'}`}>
                      S
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2 mb-0.5">
                        <p className={`text-[13px] font-semibold truncate ${isActive ? 'text-white' : 'text-slate-900'}`}>
                          Session #{conv.id}
                        </p>
                        <span className={`text-[11px] shrink-0 px-2 py-0.5 rounded-full font-medium ${isActive ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-500'}`}>
                          {conv.message_count} msgs
                        </span>
                      </div>
                      <p className={`text-[12px] truncate ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>{conv.last_message || 'No messages yet'}</p>
                      <p className={`text-[11px] mt-1 ${isActive ? 'text-slate-400' : 'text-slate-300'}`}>
                        {conv.last_message_at
                          ? new Date(conv.last_message_at).toLocaleString()
                          : '—'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Messages panel */}
        <div className={`
          ${showMessages ? 'flex' : 'hidden lg:flex'}
          flex-1 bg-white rounded-[24px] border border-slate-100 shadow-sm flex-col
          min-h-0 overflow-hidden
        `}>
          {!selected ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="text-center max-w-[280px]">
                <div className="w-16 h-16 bg-slate-900 rounded-[20px] flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <span className="text-white font-black">V</span>
                </div>
                <p className="font-bold text-slate-900">Select a conversation</p>
                <p className="text-[13px] text-slate-400 mt-1.5 leading-relaxed">Pick a chat from the left to see the full conversation between your customer and Veloxa AI.</p>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="px-4 lg:px-5 py-3.5 border-b border-slate-100 flex items-center gap-3 bg-white">
                <button
                  onClick={() => setShowMessages(false)}
                  className="lg:hidden w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 shrink-0"
                >
                  ←
                </button>
                <div className="relative shrink-0">
                  <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-white text-[13px] font-bold">S</div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 text-[14px] truncate">
                    Session #{selected.id}
                  </p>
                  <p className="text-[12px] text-slate-400">{selected.message_count} messages · Handled by Veloxa AI</p>
                </div>
                <span className="hidden sm:inline-flex text-[11px] font-semibold bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full">AI Chat</span>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 lg:p-5 space-y-3 bg-slate-50/50">
                {messages.length === 0 ? (
                  <p className="text-center text-[13px] text-slate-400 py-10">No messages in this conversation yet.</p>
                ) : messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] lg:max-w-[65%] px-4 py-2.5 rounded-2xl text-[14px] leading-relaxed ${msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-md shadow-sm'
                      : 'bg-white text-slate-700 rounded-bl-md border border-slate-100 shadow-sm'
                      }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer hint */}
              <div className="px-5 py-3 border-t border-slate-100 bg-white">
                <p className="text-[12px] text-slate-400 text-center">This conversation was handled automatically by Veloxa AI · Read-only view</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}