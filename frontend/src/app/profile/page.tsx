'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Camera, Edit3, Globe, Lock, MapPin, ShieldCheck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch, getToken } from '@/lib/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface UserPost {
  id: string;
  topic: string;
  content: string;
  imageUrl?: string | null;
  createdAt: string;
}

interface UserProfileData {
  id: string;
  email: string;
  isAdultVerified: boolean;
  connectionsCount: number;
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

  const loadProfile = () => {
    apiFetch<UserProfileData>('/profile/me')
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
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
                      src={`${API_URL}${data.profile.avatarUrl}`}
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
                    </div>
                  </div>

                  {/* Posts & Connections Counts */}
                  <div className="mt-4 flex justify-center gap-8 border-y border-[#EFECE6] py-3 sm:justify-start">
                    <div>
                      <span className="text-base font-bold text-[#2D2A32]">{data.postsCount}</span>{' '}
                      <span className="text-xs text-[#7A7480]">posts</span>
                    </div>
                    <div>
                      <span className="text-base font-bold text-[#2D2A32]">
                        {data.connectionsCount}
                      </span>{' '}
                      <span className="text-xs text-[#7A7480]">connections</span>
                    </div>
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

            {/* Posts Grid */}
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#7A7480]">
                Your Posts
              </h2>
              {data.posts.length === 0 ? (
                <div className="rounded-3xl border border-[#E8E2D9] bg-white p-8 text-center text-sm text-[#7A7480]">
                  You haven&apos;t shared any posts yet.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                  {data.posts.map((post) => (
                    <div
                      key={post.id}
                      className="overflow-hidden rounded-2xl border border-[#E8E2D9] bg-white"
                    >
                      {post.imageUrl && (
                        <img
                          src={`${API_URL}${post.imageUrl}`}
                          alt={post.topic}
                          className="h-40 w-full object-cover"
                        />
                      )}
                      <div className="p-3.5">
                        <span className="rounded-full bg-[#F3EFF8] px-2 py-0.5 text-[10px] font-semibold text-[#7C6A9A]">
                          {post.topic}
                        </span>
                        <p className="mt-2 line-clamp-3 text-xs text-[#3D3944]">{post.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
