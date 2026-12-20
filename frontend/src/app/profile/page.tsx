'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Camera, Edit3, Globe, Heart, Lock, MapPin, MessageSquare, Pencil, ShieldCheck, Trash2, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch, getImageUrl, getToken } from '@/lib/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface UserPost {
  id: string;
  topic: string;
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  _count?: { likes: number; comments: number };
}

interface ConnectedUser {
  id: string;
  profile: { displayName: string; avatarUrl?: string | null } | null;
}

interface UserProfileData {
  id: string;
  email: string;
  isAdultVerified: boolean;
  connectionsCount: number;
  connections?: ConnectedUser[];
  postsCount: number;
  posts: UserPost[];
  profile: {
    displayName: string;
    avatarUrl?: string | null;
    isPublic: boolean;
    city: string | null;
    bio: string | null;
    hobbies: string[];
  } | null;
  breakupProfile: {
    duration: string | null;
    breakupReason: string | null;
    emotionalStage: string | null;
  } | null;
}

export default function ProfilePage() {
  const [data, setData] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [openPostId, setOpenPostId] = useState<string | null>(null);
  const [modalPost, setModalPost] = useState<UserPost | null>(null);
  const [showConnections, setShowConnections] = useState(false);
  const [connSearch, setConnSearch] = useState('');
  const [postTab, setPostTab] = useState<'mine' | 'liked' | 'saved'>('mine');
  const [likedPosts, setLikedPosts] = useState<UserPost[]>([]);
  const [savedPosts, setSavedPosts] = useState<UserPost[]>([]);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [comments, setComments] = useState<Record<string, { id: string; content: string; authorDisplayName: string }[]>>({});

  const loadProfile = () => {
    apiFetch<UserProfileData>('/profile/me')
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
    apiFetch<UserPost[]>('/community/liked').then(setLikedPosts).catch(() => {});
    apiFetch<UserPost[]>('/community/saved').then(setSavedPosts).catch(() => {});
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_URL}/profile/avatar`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    });
    if (res.ok) loadProfile();
  };

  const togglePrivacy = async () => {
    if (!data?.profile) return;
    await apiFetch('/profile/me', {
      method: 'PUT',
      body: JSON.stringify({ isPublic: !data.profile.isPublic }),
    });
    loadProfile();
  };

  const toggleComments = async (postId: string) => {
    if (openPostId === postId) {
      setOpenPostId(null);
      return;
    }
    setOpenPostId(postId);
    const list = await apiFetch<{ id: string; content: string; authorDisplayName: string }[]>(
      `/community/posts/${postId}/comments`,
    ).catch(() => []);
    setComments((prev) => ({ ...prev, [postId]: list }));
  };

  const deleteComment = async (postId: string, commentId: string) => {
    await apiFetch(`/community/comments/${commentId}`, { method: 'DELETE' });
    setComments((prev) => ({
      ...prev,
      [postId]: (prev[postId] ?? []).filter((c) => c.id !== commentId),
    }));
    loadProfile();
  };

  const saveEditPost = async (postId: string) => {
    if (!editContent.trim()) return;
    await apiFetch(`/community/posts/${postId}`, {
      method: 'PUT',
      body: JSON.stringify({ content: editContent.trim() }),
    });
    setEditingPostId(null);
    loadProfile();
  };

  const deleteOwnPost = async (postId: string) => {
    await apiFetch(`/community/posts/${postId}`, { method: 'DELETE' });
    loadProfile();
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8">
        {loading ? (
          <p className="text-sm text-[#6B6570]">Loading your profile...</p>
        ) : !data ? (
          <div className="rounded-3xl border border-[#E8E2D9] bg-white p-8 text-center">
            <p className="text-sm text-[#6B6570]">Please sign in to view your profile.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Instagram-style Profile Header */}
            <section className="rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:p-8">
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                {/* Avatar with Upload */}
                <div className="relative">
                  {data.profile?.avatarUrl ? (
                    <img
                      src={getImageUrl(data.profile.avatarUrl)}
                      alt={data.profile.displayName}
                      className="h-24 w-24 rounded-full object-cover ring-4 ring-[#F3EFF8]"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#7C6A9A] to-[#6B8E6B] text-3xl font-bold text-white ring-4 ring-[#F3EFF8]">
                      {(data.profile?.displayName ?? 'M').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <label
                    title="Upload profile picture"
                    className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#2D2A32] text-white shadow-md hover:bg-[#423E48]"
                  >
                    <Camera className="h-4 w-4" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Stats & Actions */}
                <div className="flex-1 text-center sm:text-left">
                  <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
                    <div>
                      <h1 className="text-2xl font-bold text-[#2D2A32]">
                        {data.profile?.displayName ?? 'Member'}
                      </h1>
                      <div className="mt-1 flex flex-wrap items-center justify-center gap-3 text-xs text-[#7A7480] sm:justify-start">
                        {data.profile?.city && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" /> {data.profile.city}
                          </span>
                        )}
                        {data.isAdultVerified && (
                          <span className="flex items-center gap-1 text-[#4A5A4A]">
                            <ShieldCheck className="h-3.5 w-3.5" /> 18+ Verified
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={togglePrivacy}
                        className="flex items-center gap-1.5 rounded-full border border-[#E2DDD5] px-3.5 py-1.5 text-xs font-medium text-[#2D2A32] hover:bg-[#FAF8F5]"
                      >
                        {data.profile?.isPublic ? (
                          <>
                            <Globe className="h-3.5 w-3.5 text-[#6B8E6B]" /> Public
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5 text-[#7C6A9A]" /> Private
                          </>
                        )}
                      </button>
                      <Link
                        href="/onboarding"
                        className="flex items-center gap-1.5 rounded-full bg-[#2D2A32] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#423E48]"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </Link>
                      <Link
                        href="/settings"
                        className="flex items-center gap-1.5 rounded-full border border-[#E2DDD5] px-3.5 py-1.5 text-xs font-medium text-[#5A5560] hover:bg-[#FAF8F5]"
                      >
                        Settings
                      </Link>
                    </div>
                  </div>

                  {/* Posts & Connections Counts */}
                  <div className="mt-4 flex justify-center gap-8 border-y border-[#EFECE6] py-3 sm:justify-start">
                    <div>
                      <span className="text-base font-bold text-[#2D2A32]">{data.postsCount}</span>{' '}
                      <span className="text-xs text-[#7A7480]">posts</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowConnections(!showConnections)}
                      className="text-left hover:underline"
                    >
                      <span className="text-base font-bold text-[#2D2A32]">
                        {data.connectionsCount}
                      </span>{' '}
                      <span className="text-xs text-[#7A7480]">connections</span>
                    </button>
                  </div>

                  {data.profile?.bio && (
                    <p className="mt-3 text-sm leading-relaxed text-[#3D3944]">
                      {data.profile.bio}
                    </p>
                  )}

                  {data.profile?.hobbies && data.profile.hobbies.length > 0 && (
                    <div className="mt-3 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                      {data.profile.hobbies.map((h) => (
                        <span
                          key={h}
                          className="rounded-full bg-[#F4F1EA] px-2.5 py-0.5 text-xs text-[#5A5560]"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {showConnections && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#EFECE6] px-5 py-3.5">
                    <h2 className="text-sm font-bold text-[#2D2A32]">
                      Connections ({data.connectionsCount})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowConnections(false)}
                      className="rounded-full p-1 text-[#7A7480] hover:bg-[#FAF8F5]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="border-b border-[#EFECE6] px-4 py-2.5">
                    <input
                      type="text"
                      value={connSearch}
                      onChange={(e) => setConnSearch(e.target.value)}
                      placeholder="Search connections..."
                      className="w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2 text-xs outline-none focus:ring-1 focus:ring-[#7C6A9A]"
                    />
                  </div>

                  <div className="max-h-80 space-y-1 overflow-y-auto p-3">
                    {!data.connections || data.connections.length === 0 ? (
                      <p className="py-8 text-center text-xs text-[#7A7480]">No connections yet.</p>
                    ) : (
                      data.connections
                        .filter((c) =>
                          (c.profile?.displayName ?? 'Member')
                            .toLowerCase()
                            .includes(connSearch.toLowerCase()),
                        )
                        .map((c) => (
                          <div
                            key={c.id}
                            className="flex items-center justify-between rounded-2xl px-3 py-2 hover:bg-[#FAF8F5]"
                          >
                            <Link
                              href={`/profile/${c.id}`}
                              onClick={() => setShowConnections(false)}
                              className="flex items-center gap-3"
                            >
                              {c.profile?.avatarUrl ? (
                                <img
                                  src={getImageUrl(c.profile.avatarUrl)}
                                  alt={c.profile.displayName}
                                  className="h-10 w-10 rounded-full object-cover"
                                />
                              ) : (
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3EFF8] text-sm font-bold text-[#7C6A9A]">
                                  {(c.profile?.displayName ?? 'M').charAt(0).toUpperCase()}
                                </div>
                              )}
                              <span className="text-sm font-semibold text-[#2D2A32]">
                                {c.profile?.displayName ?? 'Member'}
                              </span>
                            </Link>
                            <Link
                              href={`/profile/${c.id}`}
                              onClick={() => setShowConnections(false)}
                              className="rounded-xl border border-[#E2DDD5] px-3 py-1.5 text-xs font-medium text-[#5A5560] hover:bg-white"
                            >
                              View
                            </Link>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Posts Grid */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                {(['mine', 'liked', 'saved'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setPostTab(t)}
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                      postTab === t
                        ? 'bg-[#7C6A9A] text-white'
                        : 'border border-[#E2DDD5] bg-white text-[#5A5560]'
                    }`}
                  >
                    {t === 'mine' ? 'Your Posts' : t === 'liked' ? 'Liked' : 'Saved'}
                  </button>
                ))}
              </div>
              {(postTab === 'mine' ? data.posts : postTab === 'liked' ? likedPosts : savedPosts).length === 0 ? (
                <div className="rounded-3xl border border-[#E8E2D9] bg-white p-8 text-center text-sm text-[#7A7480]">
                  No posts here yet.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                  {(postTab === 'mine' ? data.posts : postTab === 'liked' ? likedPosts : savedPosts).map((post) => (
                    <div
                      key={post.id}
                      className="overflow-hidden rounded-2xl border border-[#E8E2D9] bg-white"
                    >
                      {post.imageUrl && (
                        <Link href={`/posts/${post.id}`}>
                          <img
                            src={getImageUrl(post.imageUrl)}
                            alt={post.topic}
                            className="h-40 w-full cursor-pointer object-cover transition hover:opacity-95"
                          />
                        </Link>
                      )}
                      <div className="p-3.5">
                        <div className="flex items-center justify-between">
                          <span className="rounded-full bg-[#F3EFF8] px-2 py-0.5 text-[10px] font-semibold text-[#7C6A9A]">
                            {post.topic}
                          </span>
                          {postTab === 'mine' && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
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
                                type="button"
                                onClick={() => deleteOwnPost(post.id)}
                                title="Delete post"
                                className="text-[#9E98A6] hover:text-red-500"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                        {editingPostId === post.id ? (
                          <div className="mt-2 space-y-2">
                            <textarea
                              rows={2}
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              className="w-full rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] p-2 text-xs outline-none"
                            />
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingPostId(null)}
                                className="rounded-lg bg-[#EFECE6] px-2.5 py-1 text-[11px] text-[#5A5560]"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => saveEditPost(post.id)}
                                className="rounded-lg bg-[#7C6A9A] px-2.5 py-1 text-[11px] font-semibold text-white"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="mt-2 line-clamp-3 text-xs text-[#3D3944]">{post.content}</p>
                        )}
                        <div className="mt-3 flex items-center gap-4 border-t border-[#EFECE6] pt-2 text-[11px] text-[#7A7480]">
                          <span className="flex items-center gap-1">
                            <Heart className="h-3.5 w-3.5 text-[#C85A5A]" />
                            {post._count?.likes ?? 0}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleComments(post.id)}
                            className="flex items-center gap-1 hover:text-[#2D2A32]"
                          >
                            <MessageSquare className="h-3.5 w-3.5 text-[#7C6A9A]" />
                            {post._count?.comments ?? 0}
                          </button>
                        </div>
                        {openPostId === post.id && (
                          <div className="mt-3 space-y-2 border-t border-[#EFECE6] pt-2.5">
                            {(comments[post.id] ?? []).length === 0 ? (
                              <p className="text-[11px] text-[#7A7480]">No comments yet.</p>
                            ) : (
                              (comments[post.id] ?? []).map((c) => (
                                <div
                                  key={c.id}
                                  className="flex items-start justify-between gap-2 rounded-xl bg-[#FAF8F5] px-2.5 py-1.5 text-[11px]"
                                >
                                  <div>
                                    <span className="font-semibold text-[#2D2A32]">
                                      {c.authorDisplayName}:{' '}
                                    </span>
                                    <span className="text-[#3D3944]">{c.content}</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => deleteComment(post.id, c.id)}
                                    title="Delete comment"
                                    className="shrink-0 text-[#9E98A6] hover:text-red-500"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Instagram-style Fullscreen Post Modal */}
        {modalPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
            <div className="relative grid max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
              <button
                type="button"
                onClick={() => setModalPost(null)}
                className="absolute right-3 top-3 z-10 rounded-full bg-black/50 p-1.5 text-white hover:bg-black/70"
              >
                <X className="h-4 w-4" />
              </button>

              {modalPost.imageUrl && (
                <div className="flex items-center justify-center bg-black">
                  <img
                    src={`${API_URL}${modalPost.imageUrl}`}
                    alt={modalPost.topic}
                    className="max-h-[75vh] w-full object-contain"
                  />
                </div>
              )}

              <div className="flex flex-col justify-between p-6">
                <div>
                  <span className="rounded-full bg-[#F3EFF8] px-3 py-1 text-xs font-semibold text-[#7C6A9A]">
                    {modalPost.topic}
                  </span>
                  <p className="mt-3 text-sm text-[#2D2A32]">{modalPost.content}</p>
                  <div className="mt-4 flex items-center gap-4 border-y border-[#EFECE6] py-2.5 text-xs text-[#7A7480]">
                    <span className="flex items-center gap-1.5">
                      <Heart className="h-4 w-4 text-[#C85A5A]" />
                      {modalPost._count?.likes ?? 0} likes
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="h-4 w-4 text-[#7C6A9A]" />
                      {modalPost._count?.comments ?? 0} comments
                    </span>
                  </div>

                  <div className="mt-4 max-h-56 space-y-2 overflow-y-auto">
                    {(comments[modalPost.id] ?? []).length === 0 ? (
                      <p className="text-xs text-[#7A7480]">No comments yet.</p>
                    ) : (
                      (comments[modalPost.id] ?? []).map((c) => (
                        <div
                          key={c.id}
                          className="flex items-start justify-between gap-2 rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-[#2D2A32]">
                              {c.authorDisplayName}:{' '}
                            </span>
                            <span className="text-[#3D3944]">{c.content}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteComment(modalPost.id, c.id)}
                            title="Delete comment"
                            className="shrink-0 text-[#9E98A6] hover:text-red-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
