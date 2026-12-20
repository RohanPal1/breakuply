'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, Flag, Heart, ImagePlus, MessageSquare, Pencil, Send, Trash2, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch, getImageUrl, getToken } from '@/lib/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface PostItem {
  id: string;
  authorId?: string | null;
  topic: string;
  content: string;
  imageUrl?: string | null;
  authorDisplayName: string;
  commentCount: number;
  likesCount: number;
  likedByMe?: boolean;
  savedByMe?: boolean;
  createdAt: string;
}

interface CommentItem {
  id: string;
  content: string;
  authorDisplayName: string;
  createdAt: string;
}

const TOPICS = [
  'Moving On',
  'Long-Distance',
  'Trust & Betrayal',
  'Sudden Breakup',
  'Self-Care',
  'No-Contact',
  'Overthinking',
  'Rebuilding Confidence',
  'New Beginnings',
  'Family & Friends',
  'Vent / Late Night Thoughts',
  'Small Wins',
];

export default function CommunityPage() {
  const [tab, setTab] = useState<'feed' | 'saved'>('feed');
  const [filterTopic, setFilterTopic] = useState<string>('All');
  const [myUserId, setMyUserId] = useState<string>('');
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [topic, setTopic] = useState('Moving On');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [posting, setPosting] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const [openPostId, setOpenPostId] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, CommentItem[]>>({});
  const [commentText, setCommentText] = useState('');

  const [reportTargetUserId, setReportTargetUserId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('Harassment or unkind behavior');

  const loadPosts = (activeTab = tab, selectedTopic = filterTopic) => {
    const query =
      activeTab === 'feed' && selectedTopic !== 'All'
        ? `?topic=${encodeURIComponent(selectedTopic)}`
        : '';
    const endpoint = activeTab === 'saved' ? '/community/saved' : `/community/posts${query}`;
    apiFetch<PostItem[]>(endpoint)
      .then(setPosts)
      .catch(() => setPosts([]));
  };

  useEffect(() => {
    apiFetch<{ id: string }>('/profile/me')
      .then((me) => setMyUserId(me.id))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadPosts(tab, filterTopic);
  }, [tab, filterTopic]);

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

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageUrl) return;
    setPosting(true);
    try {
      await apiFetch('/community/posts', {
        method: 'POST',
        body: JSON.stringify({
          topic,
          content: content.trim() || 'Shared a moment',
          isAnonymous,
          imageUrl: imageUrl ?? undefined,
        }),
      });
      setContent('');
      setImageUrl(null);
      loadPosts('feed');
      setTab('feed');
    } finally {
      setPosting(false);
    }
  };

  const toggleLike = async (postId: string) => {
    await apiFetch(`/community/posts/${postId}/like`, { method: 'POST' });
    loadPosts(tab);
  };

  const toggleSave = async (postId: string) => {
    await apiFetch(`/community/posts/${postId}/save`, { method: 'POST' });
    loadPosts(tab);
  };

  const toggleComments = async (postId: string) => {
    if (openPostId === postId) {
      setOpenPostId(null);
      return;
    }
    setOpenPostId(postId);
    const list = await apiFetch<CommentItem[]>(`/community/posts/${postId}/comments`).catch(
      () => [],
    );
    setComments((prev) => ({ ...prev, [postId]: list }));
  };

  const handleAddComment = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await apiFetch(`/community/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content: commentText.trim(), isAnonymous: true }),
    });
    setCommentText('');
    const list = await apiFetch<CommentItem[]>(`/community/posts/${postId}/comments`).catch(
      () => [],
    );
    setComments((prev) => ({ ...prev, [postId]: list }));
    loadPosts(tab);
  };

  const deletePost = async (postId: string) => {
    await apiFetch(`/community/posts/${postId}`, { method: 'DELETE' });
    loadPosts(tab, filterTopic);
  };

  const saveEditPost = async (postId: string) => {
    if (!editContent.trim()) return;
    await apiFetch(`/community/posts/${postId}`, {
      method: 'PUT',
      body: JSON.stringify({ content: editContent.trim() }),
    });
    setEditingPostId(null);
    loadPosts(tab, filterTopic);
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTargetUserId) return;
    await apiFetch(`/safety/report/${reportTargetUserId}`, {
      method: 'POST',
      body: JSON.stringify({ reason: reportReason }),
    });
    setReportTargetUserId(null);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#2D2A32]">Community Feed</h1>
            <p className="text-sm text-[#6B6570]">Share moments, photos, and supportive stories.</p>
          </div>

          <div className="flex rounded-full bg-[#EFECE6] p-1">
            <button
              onClick={() => setTab('feed')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                tab === 'feed' ? 'bg-white text-[#2D2A32] shadow-xs' : 'text-[#6B6570]'
              }`}
            >
              Feed
            </button>
            <button
              onClick={() => setTab('saved')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                tab === 'saved' ? 'bg-white text-[#2D2A32] shadow-xs' : 'text-[#6B6570]'
              }`}
            >
              Saved
            </button>
          </div>
        </div>

        {tab === 'feed' && (
          <form
            onSubmit={handleCreatePost}
            className="mb-8 rounded-3xl border border-[#E8E2D9] bg-white p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="rounded-full border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-1 text-xs font-medium text-[#5A5560] outline-none"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <label className="flex items-center gap-2 text-xs text-[#5A5560]">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                />
                Post anonymously
              </label>
            </div>

            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share a moment, win, or thought..."
              className="w-full rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] p-3 text-sm outline-none focus:border-[#7C6A9A]"
            />

            {imageUrl && (
              <div className="relative mt-3 overflow-hidden rounded-2xl border border-[#E8E2D9]">
                <img src={getImageUrl(imageUrl)} alt="Upload preview" className="max-h-64 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl(null)}
                  className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="mt-3 flex items-center justify-between">
              <label className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#F4F1EA] px-3 py-2 text-xs font-medium text-[#5A5560] hover:bg-[#E8E2D9]">
                <ImagePlus className="h-4 w-4" />
                <span>Add Photo</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>

              <button
                type="submit"
                disabled={posting || (!content.trim() && !imageUrl)}
                className="flex items-center gap-1.5 rounded-xl bg-[#7C6A9A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6A5888] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {posting ? 'Posting...' : 'Share'}
              </button>
            </div>
          </form>
        )}

        {tab === 'feed' && (
          <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
            {['All', ...TOPICS].map((t) => (
              <button
                key={t}
                onClick={() => setFilterTopic(t)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  filterTopic === t
                    ? 'bg-[#7C6A9A] text-white'
                    : 'border border-[#E2DDD5] bg-white text-[#5A5560] hover:bg-[#EFECE6]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          {posts.map((post) => {
            const isOpen = openPostId === post.id;
            const postComments = comments[post.id] ?? [];

            return (
              <article
                key={post.id}
                id={`post-${post.id}`}
                className="flex flex-col rounded-3xl border border-[#E8E2D9] bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-center justify-between text-xs text-[#7A7480]">
                  {post.authorId ? (
                    <Link
                      href={`/profile/${post.authorId}`}
                      className="flex items-center gap-2 font-semibold text-[#2D2A32] hover:underline"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F3EFF8] text-[11px] font-bold text-[#7C6A9A]">
                        {post.authorDisplayName.charAt(0).toUpperCase()}
                      </span>
                      {post.authorDisplayName}
                    </Link>
                  ) : (
                    <span className="font-semibold text-[#2D2A32]">{post.authorDisplayName}</span>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F3EFF8] px-2.5 py-0.5 text-[#7C6A9A]">
                      {post.topic}
                    </span>
                    {post.authorId && post.authorId === myUserId && (
                      <>
                        <button
                          onClick={() => {
                            setEditingPostId(post.id);
                            setEditContent(post.content);
                          }}
                          title="Edit post"
                          className="text-[#9E98A6] hover:text-[#7C6A9A]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => deletePost(post.id)}
                          title="Delete post"
                          className="text-[#9E98A6] hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                    {post.authorId && post.authorId !== myUserId && (
                      <button
                        onClick={() => setReportTargetUserId(post.authorId!)}
                        title="Report"
                        className="text-[#9E98A6] hover:text-red-500"
                      >
                        <Flag className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {editingPostId === post.id ? (
                  <div className="mt-3 space-y-2">
                    <textarea
                      rows={2}
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] p-2.5 text-sm outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingPostId(null)}
                        className="rounded-lg bg-[#EFECE6] px-3 py-1 text-xs text-[#5A5560]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEditPost(post.id)}
                        className="rounded-lg bg-[#7C6A9A] px-3 py-1 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-[#3D3944]">{post.content}</p>
                )}

                {post.imageUrl && (
                  <Link href={`/posts/${post.id}`}>
                    <img
                      src={getImageUrl(post.imageUrl)}
                      alt="Post attachment"
                      className="mt-3 mb-4 h-64 w-full cursor-pointer rounded-2xl object-cover transition hover:opacity-95"
                    />
                  </Link>
                )}

                <div className="mt-auto flex items-center justify-between border-t border-[#EFECE6] pt-3 text-xs text-[#7A7480]">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => toggleLike(post.id)}
                      className={`flex items-center gap-1.5 transition ${
                        post.likedByMe ? 'font-semibold text-[#C85A5A]' : 'hover:text-[#2D2A32]'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-[#C85A5A]' : ''}`} />
                      <span>{post.likesCount}</span>
                    </button>

                    <button
                      onClick={() => toggleComments(post.id)}
                      className="flex items-center gap-1.5 hover:text-[#2D2A32]"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>{post.commentCount} replies</span>
                    </button>
                  </div>

                  <button
                    onClick={() => toggleSave(post.id)}
                    className={`flex items-center gap-1 transition ${
                      post.savedByMe ? 'font-semibold text-[#7C6A9A]' : 'hover:text-[#2D2A32]'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${post.savedByMe ? 'fill-[#7C6A9A]' : ''}`} />
                    <span>{post.savedByMe ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

                {isOpen && (
                  <div className="mt-4 space-y-3 border-t border-[#EFECE6] pt-4">
                    {postComments.map((c) => (
                      <div key={c.id} className="rounded-2xl bg-[#FAF8F5] px-4 py-2.5 text-xs">
                        <span className="font-semibold text-[#2D2A32]">{c.authorDisplayName}: </span>
                        <span className="text-[#3D3944]">{c.content}</span>
                      </div>
                    ))}
                    <form onSubmit={(e) => handleAddComment(e, post.id)} className="flex gap-2">
                      <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Write a supportive reply (anonymous)..."
                        className="flex-1 rounded-full bg-[#FAF8F5] px-3.5 py-2 text-xs outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-full bg-[#7C6A9A] px-3.5 py-2 text-xs font-medium text-white"
                      >
                        Reply
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Report Modal */}
        {reportTargetUserId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <form
              onSubmit={submitReport}
              className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl"
            >
              <h2 className="text-base font-bold text-[#2D2A32]">Report Content</h2>
              <p className="mt-1 text-xs text-[#6B6570]">
                Help us keep Breakuply safe. Why are you reporting this?
              </p>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="mt-4 w-full rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-xs outline-none"
              >
                <option value="Harassment or unkind behavior">Harassment or unkind behavior</option>
                <option value="Spam or self-promotion">Spam or self-promotion</option>
                <option value="Inappropriate content">Inappropriate content</option>
              </select>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportTargetUserId(null)}
                  className="rounded-xl bg-[#EFECE6] px-4 py-2 text-xs font-medium text-[#5A5560]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
