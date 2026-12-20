'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { io, Socket } from 'socket.io-client';
import { ArrowLeft, Send, UserCircle, MessageCircle, ImagePlus, Reply, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch, getImageUrl, getToken } from '@/lib/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface Conversation {
  id: string;
  members: { user: { id: string; profile: { displayName: string } | null } }[];
  messages: { content: string; createdAt: string }[];
}

interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  imageUrl?: string | null;
  replyToText?: string | null;
  createdAt: string;
}

interface NoteItem {
  id: string;
  userId: string;
  content: string;
  displayName: string;
  avatarUrl?: string | null;
}

export default function ChatPage() {
  const [myUserId, setMyUserId] = useState<string>('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [unreadConvIds, setUnreadConvIds] = useState<Set<string>>(new Set());

  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [myNote, setMyNote] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const socket = io(API_URL);
    socketRef.current = socket;

    Promise.all([
      apiFetch<{ id: string }>('/profile/me'),
      apiFetch<Conversation[]>('/chat/conversations'),
      apiFetch<NoteItem[]>('/chat/notes').catch(() => []),
    ])
      .then(([me, convs, nts]) => {
        setMyUserId(me.id);
        setConversations(convs);
        setNotes(nts);
        socket.emit('registerUser', { userId: me.id });
        const targetUserId = new URLSearchParams(window.location.search).get('userId');
        if (targetUserId) {
          const match = convs.find((c) => c.members.some((m) => m.user.id === targetUserId));
          if (match) setActiveConvId(match.id);
        }
      })
      .catch(() => {});

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }

    socket.on('newMessage', (msg: ChatMessage & { conversationId?: string }) => {
      setPartnerTyping(false);
      setMessages((prev) => [...prev, msg]);
      if (msg.senderId !== myUserId) {
        if (msg.conversationId && msg.conversationId !== activeConvId) {
          setUnreadConvIds((prev) => new Set(prev).add(msg.conversationId!));
        }
        if (
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted' &&
          (document.hidden || msg.conversationId !== activeConvId)
        ) {
          new Notification('New message on Breakuply', { body: msg.content });
        }
      }
    });
    socket.on('onlineUsers', (ids: string[]) => {
      setOnlineUsers(new Set(ids));
    });
    socket.on('userTyping', () => setPartnerTyping(true));
    socket.on('userStopTyping', () => setPartnerTyping(false));

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!activeConvId) return;
    setPartnerTyping(false);
    setUnreadConvIds((prev) => {
      const next = new Set(prev);
      next.delete(activeConvId);
      return next;
    });
    socketRef.current?.emit('joinConversation', { conversationId: activeConvId });
    apiFetch<ChatMessage[]>(`/chat/conversations/${activeConvId}/messages`)
      .then(setMessages)
      .catch(() => setMessages([]));
    apiFetch(`/chat/conversations/${activeConvId}/read`, { method: 'POST' }).catch(() => {});
  }, [activeConvId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, partnerTyping]);

  const handleTextChange = (val: string) => {
    setText(val);
    if (!activeConvId || !myUserId) return;
    socketRef.current?.emit('typing', { conversationId: activeConvId, userId: myUserId });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('stopTyping', { conversationId: activeConvId, userId: myUserId });
    }, 1500);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_URL}/community/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    });
    if (res.ok) {
      const data = await res.json();
      setImageUrl(data.imageUrl);
    }
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!text.trim() && !imageUrl) || !activeConvId || !myUserId) return;
    socketRef.current?.emit('sendMessage', {
      userId: myUserId,
      conversationId: activeConvId,
      content: text.trim() || 'Shared a photo',
      imageUrl: imageUrl ?? undefined,
      replyToText: replyTo?.content ?? undefined,
    });
    socketRef.current?.emit('stopTyping', { conversationId: activeConvId, userId: myUserId });
    setText('');
    setImageUrl(null);
    setReplyTo(null);
  };

  const postNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myNote.trim()) return;
    await apiFetch('/chat/notes', {
      method: 'POST',
      body: JSON.stringify({ content: myNote.trim() }),
    });
    setMyNote('');
    apiFetch<NoteItem[]>('/chat/notes').then(setNotes).catch(() => {});
  };

  const activeConv = conversations.find((c) => c.id === activeConvId);
  const activePartner = activeConv?.members[0]?.user;
  const partnerName = activePartner?.profile?.displayName ?? 'Member';
  const isPartnerOnline = activePartner ? onlineUsers.has(activePartner.id) : false;

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <div className="mx-auto max-w-5xl px-4 pt-5">
        {/* Instagram-style 24h Notes Strip */}
        <div className="mb-5 flex items-end gap-5 overflow-x-auto rounded-3xl border border-[#E8E2D9] bg-white px-5 py-4 shadow-xs">
          <form onSubmit={postNote} className="flex shrink-0 flex-col items-center gap-1.5">
            <div className="relative flex flex-col items-center">
              <div className="mb-1 flex items-center gap-1 rounded-2xl border border-[#E2DDD5] bg-[#FAF8F5] px-2.5 py-1 shadow-xs">
                <input
                  type="text"
                  maxLength={60}
                  value={myNote}
                  onChange={(e) => setMyNote(e.target.value)}
                  placeholder="Share a thought..."
                  className="w-28 bg-transparent text-[11px] text-[#2D2A32] placeholder-[#9E98A6] outline-none"
                />
                <button
                  type="submit"
                  disabled={!myNote.trim()}
                  className="rounded-full bg-[#7C6A9A] px-2 py-0.5 text-[10px] font-semibold text-white disabled:opacity-40"
                >
                  Post
                </button>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#F3EFF8] to-[#E8E2D9] text-lg font-bold text-[#7C6A9A] ring-2 ring-[#7C6A9A]/25">
                +
              </div>
            </div>
            <span className="text-[11px] font-medium text-[#7A7480]">Your Note</span>
          </form>

          {notes.map((n) => (
            <Link
              key={n.id}
              href={`/profile/${n.userId}`}
              className="group flex shrink-0 flex-col items-center gap-1.5"
            >
              <div className="relative flex flex-col items-center">
                <div className="relative z-10 -mb-2 max-w-[130px] truncate rounded-2xl border border-[#E8E2D9] bg-white px-3 py-1.5 text-[11px] font-medium text-[#2D2A32] shadow-sm transition group-hover:-translate-y-0.5">
                  {n.content}
                </div>
                {n.avatarUrl ? (
                  <img
                    src={getImageUrl(n.avatarUrl)}
                    alt={n.displayName}
                    className="h-14 w-14 rounded-full object-cover ring-2 ring-[#7C6A9A]/30"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#7C6A9A] to-[#6B8E6B] text-base font-bold text-white ring-2 ring-[#7C6A9A]/30">
                    {n.displayName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <span className="max-w-[72px] truncate text-[11px] font-medium text-[#5A5560]">
                {n.displayName}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <main className="mx-auto grid max-w-5xl gap-5 px-4 pb-6 md:grid-cols-3">
        {/* Sidebar: Conversations (hidden on mobile when a chat is open) */}
        <div
          className={`rounded-3xl border border-[#E8E2D9] bg-white p-4 ${
            activeConvId ? 'hidden md:block' : 'block'
          }`}
        >
          <h2 className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-[#7A7480]">
            Conversations
          </h2>
          {conversations.length === 0 ? (
            <div className="py-10 text-center">
              <MessageCircle className="mx-auto mb-2 h-7 w-7 text-[#C4BECB]" />
              <p className="text-xs text-[#7A7480]">
                No conversations yet. Accept a request or connect from Discover!
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {conversations.map((c) => {
                const partner = c.members[0]?.user;
                const other = partner?.profile?.displayName ?? 'Member';
                const lastMsg = c.messages[0]?.content;
                const active = c.id === activeConvId;
                const online = partner ? onlineUsers.has(partner.id) : false;
                const hasUnread = unreadConvIds.has(c.id);
                return (
                  <button
                    key={c.id}
                    onClick={() => setActiveConvId(c.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                      active
                        ? 'bg-[#F3EFF8]'
                        : hasUnread
                          ? 'animate-pulse bg-[#FDF2F2] ring-1 ring-[#C85A5A]/40'
                          : 'hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                          active ? 'bg-[#7C6A9A] text-white' : 'bg-[#EFECE6] text-[#5A5560]'
                        }`}
                      >
                        {other.charAt(0).toUpperCase()}
                      </div>
                      {online && (
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm font-semibold ${
                          active ? 'text-[#7C6A9A]' : 'text-[#2D2A32]'
                        }`}
                      >
                        {other}
                      </p>
                      {lastMsg && <p className="truncate text-xs text-[#7A7480]">{lastMsg}</p>}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Main Chat Area (hidden on mobile when no chat is selected) */}
        <div
          className={`flex h-[580px] flex-col overflow-hidden rounded-3xl border border-[#E8E2D9] bg-white md:col-span-2 ${
            activeConvId ? 'flex' : 'hidden md:flex'
          }`}
        >
          {!activeConv ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3EFF8] text-[#7C6A9A]">
                <MessageCircle className="h-8 w-8" />
              </div>
              <h3 className="text-base font-semibold text-[#2D2A32]">Your Messages</h3>
              <p className="mt-1 max-w-xs text-xs text-[#7A7480]">
                Select a conversation from the left to read and send private messages.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-[#EFECE6] px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveConvId(null)}
                    className="rounded-full p-1 text-[#5A5560] hover:bg-[#FAF8F5] md:hidden"
                    title="Back to conversations"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <div className="relative">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3EFF8] text-sm font-bold text-[#7C6A9A]">
                      {partnerName.charAt(0).toUpperCase()}
                    </div>
                    {isPartnerOnline && (
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                    )}
                  </div>
                  <div>
                    <span className="block text-sm font-semibold text-[#2D2A32]">{partnerName}</span>
                    <span className="text-[11px] text-[#7A7480]">
                      {partnerTyping ? 'typing...' : isPartnerOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                </div>
                {activePartner && (
                  <Link
                    href={`/profile/${activePartner.id}`}
                    className="flex items-center gap-1.5 rounded-full border border-[#E2DDD5] px-3 py-1.5 text-xs font-medium text-[#5A5560] hover:bg-[#FAF8F5]"
                  >
                    <UserCircle className="h-3.5 w-3.5" /> View Profile
                  </Link>
                )}
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF8F5]/50 p-5">
                {messages.length === 0 ? (
                  <div className="mt-16 text-center">
                    <p className="text-sm text-[#7A7480]">Say hello! Share what&apos;s on your mind.</p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const mine = m.senderId === myUserId;
                    return (
                      <div
                        key={m.id}
                        className={`group flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}
                      >
                        {!mine && (
                          <button
                            type="button"
                            onClick={() => setReplyTo(m)}
                            title="Reply"
                            className="opacity-0 transition group-hover:opacity-100 text-[#9E98A6] hover:text-[#7C6A9A]"
                          >
                            <Reply className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                            mine
                              ? 'rounded-br-sm bg-[#7C6A9A] text-white'
                              : 'rounded-bl-sm border border-[#E8E2D9] bg-white text-[#2D2A32]'
                          }`}
                        >
                          {m.replyToText && (
                            <div
                              className={`mb-1.5 rounded-lg border-l-2 px-2 py-1 text-[11px] ${
                                mine
                                  ? 'border-white/60 bg-white/15 text-white/90'
                                  : 'border-[#7C6A9A] bg-[#FAF8F5] text-[#6B6570]'
                              }`}
                            >
                              {m.replyToText}
                            </div>
                          )}
                          {m.imageUrl && (
                            <img
                              src={getImageUrl(m.imageUrl)}
                              alt="Chat media"
                              className="mb-2 max-h-56 rounded-xl object-cover"
                            />
                          )}
                          <p>{m.content}</p>
                        </div>
                        {mine && (
                          <button
                            type="button"
                            onClick={() => setReplyTo(m)}
                            title="Reply"
                            className="opacity-0 transition group-hover:opacity-100 text-[#9E98A6] hover:text-[#7C6A9A]"
                          >
                            <Reply className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {replyTo && (
                <div className="flex items-center justify-between border-t border-[#EFECE6] bg-[#FAF8F5] px-4 py-2 text-xs text-[#5A5560]">
                  <span className="truncate">Replying to: &ldquo;{replyTo.content}&rdquo;</span>
                  <button type="button" onClick={() => setReplyTo(null)}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {imageUrl && (
                <div className="flex items-center gap-2 border-t border-[#EFECE6] bg-[#FAF8F5] px-4 py-2">
                  <img src={getImageUrl(imageUrl)} alt="Preview" className="h-12 w-12 rounded-lg object-cover" />
                  <button type="button" onClick={() => setImageUrl(null)} className="text-xs text-red-500">
                    Remove
                  </button>
                </div>
              )}

              <form
                onSubmit={sendMessage}
                className="flex items-center gap-2 border-t border-[#EFECE6] bg-white p-3"
              >
                <label className="cursor-pointer rounded-full p-2 text-[#5A5560] hover:bg-[#FAF8F5]">
                  <ImagePlus className="h-4 w-4" />
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => handleTextChange(e.target.value)}
                  placeholder="Write a supportive message..."
                  className="flex-1 rounded-full bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#7C6A9A]"
                />
                <button
                  type="submit"
                  disabled={!activeConvId || (!text.trim() && !imageUrl)}
                  className="rounded-full bg-[#7C6A9A] p-2.5 text-white transition hover:bg-[#6A5888] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
