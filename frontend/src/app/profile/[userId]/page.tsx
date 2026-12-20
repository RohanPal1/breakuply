'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Ban, Check, Lock, MapPin, MessageCircle, UserPlus } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch, getImageUrl } from '@/lib/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface UserPost {
  id: string;
  topic: string;
  content: string;
  imageUrl?: string | null;
}

interface PublicProfile {
  id: string;
  displayName: string;
  avatarUrl?: string | null;
  isPublic: boolean;
  canViewDetails: boolean;
  connectionStatus?: 'NONE' | 'PENDING' | 'ACCEPTED';
  connectionsCount: number;
  postsCount: number;
  posts: UserPost[];
  city: string | null;
  bio: string | null;
  hobbies: string[];
  breakupProfile: {
    duration: string | null;
    breakupReason: string | null;
    emotionalStage: string | null;
  } | null;
}

function UserProfileContent() {
  const params = useParams<{ userId: string }>();
  const router = useRouter();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.userId) return;
    apiFetch<PublicProfile>(`/profile/${params.userId}`)
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [params?.userId]);

  const handleBlock = async () => {
    if (!profile) return;
    await apiFetch(`/safety/block/${profile.id}`, { method: 'POST' });
    router.push('/discover');
  };

  const handleConnect = async () => {
    if (!profile) return;
    await apiFetch(`/chat/connect/${profile.id}`, {
      method: 'POST',
      body: JSON.stringify({ message: 'Hi! Would love to connect.' }),
    });
    setProfile({ ...profile, connectionStatus: 'PENDING' });
  };

  const handleRemoveConnection = async () => {
    if (!profile) return;
    await apiFetch(`/chat/connect/${profile.id}`, { method: 'DELETE' });
    setProfile({ ...profile, connectionStatus: 'NONE' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <button
          onClick={() => router.back()}
          className="mb-4 flex items-center gap-1.5 text-xs font-medium text-[#6B6570] hover:text-[#2D2A32]"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        {loading ? (
          <p className="text-sm text-[#6B6570]">Loading profile...</p>
        ) : !profile ? (
          <div className="rounded-3xl border border-[#E8E2D9] bg-white p-8 text-center">
            <p className="text-sm text-[#6B6570]">Profile not found or unavailable.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:p-8">
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                {profile.avatarUrl ? (
                  <img
                    src={getImageUrl(profile.avatarUrl)}
                    alt={profile.displayName}
                    className="h-24 w-24 rounded-full object-cover ring-4 ring-[#F3EFF8]"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#7C6A9A] to-[#6B8E6B] text-3xl font-bold text-white ring-4 ring-[#F3EFF8]">
                    {profile.displayName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="flex-1 text-center sm:text-left">
                  <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
                    <div>
                      <h1 className="text-2xl font-bold text-[#2D2A32]">{profile.displayName}</h1>
                      {profile.city && (
                        <p className="mt-0.5 flex items-center justify-center gap-1 text-xs text-[#7A7480] sm:justify-start">
                          <MapPin className="h-3.5 w-3.5" /> {profile.city}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      {profile.connectionStatus === 'ACCEPTED' ? (
                        <>
                          <button
                            onClick={() => router.push(`/chat?userId=${profile.id}`)}
                            className="flex items-center gap-1.5 rounded-full bg-[#6B8E6B] px-4 py-1.5 text-xs font-semibold text-white"
                          >
                            <MessageCircle className="h-3.5 w-3.5" /> Message
                          </button>
                          <button
                            onClick={handleRemoveConnection}
                            className="flex items-center gap-1.5 rounded-full border border-[#E2DDD5] px-3 py-1.5 text-xs font-medium text-[#5A5560] hover:bg-[#FAF8F5]"
                          >
                            Unfriend
                          </button>
                        </>
                      ) : profile.connectionStatus === 'PENDING' ? (
                        <button
                          onClick={handleRemoveConnection}
                          title="Click to cancel request"
                          className="flex items-center gap-1.5 rounded-full bg-[#F4F7F4] px-4 py-1.5 text-xs font-semibold text-[#4A5A4A] hover:bg-red-50 hover:text-red-600"
                        >
                          <Check className="h-3.5 w-3.5" /> Requested (Cancel)
                        </button>
                      ) : (
                        <button
                          onClick={handleConnect}
                          className="flex items-center gap-1.5 rounded-full bg-[#7C6A9A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#6A5888]"
                        >
                          <UserPlus className="h-3.5 w-3.5" /> Connect
                        </button>
                      )}
                      <button
                        onClick={handleBlock}
                        className="flex items-center gap-1.5 rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        <Ban className="h-3.5 w-3.5" /> Block
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-center gap-8 border-y border-[#EFECE6] py-3 sm:justify-start">
                    <div>
                      <span className="text-base font-bold text-[#2D2A32]">
                        {profile.postsCount}
                      </span>{' '}
                      <span className="text-xs text-[#7A7480]">posts</span>
                    </div>
                    <div>
                      <span className="text-base font-bold text-[#2D2A32]">
                        {profile.connectionsCount}
                      </span>{' '}
                      <span className="text-xs text-[#7A7480]">connections</span>
                    </div>
                  </div>

                  {profile.canViewDetails && profile.bio && (
                    <p className="mt-3 text-sm leading-relaxed text-[#3D3944]">{profile.bio}</p>
                  )}

                  {profile.canViewDetails && profile.hobbies.length > 0 && (
                    <div className="mt-3 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                      {profile.hobbies.map((h) => (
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

            {!profile.canViewDetails ? (
              <div className="rounded-3xl border border-[#E8E2D9] bg-white p-10 text-center">
                <Lock className="mx-auto mb-2 h-8 w-8 text-[#7C6A9A]" />
                <h2 className="text-sm font-semibold text-[#2D2A32]">This Account is Private</h2>
                <p className="mt-1 text-xs text-[#7A7480]">
                  Connect with {profile.displayName} to see their posts and shared experiences.
                </p>
              </div>
            ) : (
              <section>
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#7A7480]">
                  Posts
                </h2>
                {profile.posts.length === 0 ? (
                  <div className="rounded-3xl border border-[#E8E2D9] bg-white p-8 text-center text-sm text-[#7A7480]">
                    No public posts yet.
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                    {profile.posts.map((post) => (
                      <div
                        key={post.id}
                        className="overflow-hidden rounded-2xl border border-[#E8E2D9] bg-white"
                      >
                        {post.imageUrl && (
                          <img
                            src={getImageUrl(post.imageUrl)}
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
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function UserProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] p-8 text-sm text-[#6B6570]">
          Loading profile...
        </div>
      }
    >
      <UserProfileContent />
    </Suspense>
  );
}
