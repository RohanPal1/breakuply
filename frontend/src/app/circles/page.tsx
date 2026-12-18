'use client';

import { useEffect, useState } from 'react';
import { Send, Users } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch } from '@/lib/api';

interface Circle {
  slug: string;
  name: string;
  description: string;
}

interface CircleMessage {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export default function CirclesPage() {
  const [circles, setCircles] = useState<Circle[]>([]);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [messages, setMessages] = useState<CircleMessage[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    apiFetch<Circle[]>('/circles')
      .then(setCircles)
      .catch(() => {});
  }, []);

  const loadMessages = (slug: string) => {
    apiFetch<CircleMessage[]>(`/circles/${slug}/messages`)
      .then(setMessages)
      .catch(() => setMessages([]));
  };

  useEffect(() => {
    if (activeSlug) loadMessages(activeSlug);
  }, [activeSlug]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !activeSlug) return;
    await apiFetch(`/circles/${activeSlug}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content: text.trim() }),
    });
    setText('');
    loadMessages(activeSlug);
  };

  const activeCircle = circles.find((c) => c.slug === activeSlug);

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-[#2D2A32]">Support Circles</h1>
          <p className="text-sm text-[#6B6570]">
            Join topic-based group spaces to talk with people navigating similar experiences.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl border border-[#E8E2D9] bg-white p-4 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 px-2 text-xs font-semibold uppercase tracking-wider text-[#7A7480]">
              <Users className="h-4 w-4 text-[#7C6A9A]" /> Rooms
            </h2>
            <div className="space-y-2">
              {circles.map((c) => {
                const active = c.slug === activeSlug;
                return (
                  <button
                    key={c.slug}
                    onClick={() => setActiveSlug(c.slug)}
                    className={`w-full rounded-2xl p-3 text-left transition ${
                      active ? 'bg-[#F3EFF8] ring-1 ring-[#7C6A9A]/30' : 'hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <p
                      className={`text-sm font-semibold ${
                        active ? 'text-[#7C6A9A]' : 'text-[#2D2A32]'
                      }`}
                    >
                      {c.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#7A7480]">{c.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex h-[560px] flex-col overflow-hidden rounded-3xl border border-[#E8E2D9] bg-white shadow-sm md:col-span-2">
            {!activeCircle ? (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3EFF8] text-[#7C6A9A]">
                  <Users className="h-8 w-8" />
                </div>
                <h3 className="text-base font-semibold text-[#2D2A32]">Select a Support Circle</h3>
                <p className="mt-1 max-w-xs text-xs text-[#7A7480]">
                  Choose a room from the left to read and join the group conversation.
                </p>
              </div>
            ) : (
              <>
                <div className="border-b border-[#EFECE6] px-5 py-3.5">
                  <h2 className="text-sm font-bold text-[#2D2A32]">{activeCircle.name}</h2>
                  <p className="text-xs text-[#7A7480]">{activeCircle.description}</p>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF8F5]/50 p-5">
                  {messages.length === 0 ? (
                    <p className="mt-20 text-center text-sm text-[#7A7480]">
                      Start the conversation in this circle.
                    </p>
                  ) : (
                    messages.map((m) => (
                      <div key={m.id} className="rounded-2xl border border-[#E8E2D9] bg-white p-3.5 shadow-xs">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#7C6A9A]">{m.authorName}</span>
                          <span className="text-[11px] text-[#7A7480]">
                            {new Date(m.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-[#2D2A32]">{m.content}</p>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={sendMessage}
                  className="flex items-center gap-2 border-t border-[#EFECE6] p-3"
                >
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Share with the circle..."
                    className="flex-1 rounded-full bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#7C6A9A]"
                  />
                  <button
                    type="submit"
                    disabled={!text.trim()}
                    className="rounded-full bg-[#7C6A9A] p-2.5 text-white hover:bg-[#6A5888] disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
