'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Heart, MessageSquare, Send, Trash2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch, getImageUrl } from '@/lib/api';

interface PostDetail {
  id: string;
  topic: string;
  content: string;
  imageUrl?: string | null;
  authorDisplayName: string;
  likesCount: number;
  likedByMe: boolean;
  commentCount: number;
  createdAt: string;
}

interface CommentItem {
  id: string;
  content: string;
  authorDisplayName: string;
  createdAt: string;
}

function PostDetailContent() {
  const params = useParams<{ postId: string }>();
  const router = useRouter();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    if (!params?.postId) return;
    Promise.all([
      apiFetch<PostDetail>(`/community/posts/${params.postId}`),
      apiFetch<CommentItem[]>(`/community/posts/${params.postId}/comments`),
    ])
      .then(([p, c]) => {
        setPost(p);
        setComments(c);
      })
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [params?.postId]);

  const toggleLike = async () => {
    if (!post) return;
    await apiFetch(`/community/posts/${post.id}/like`, { method: 'POST' });
    loadData();
  };

  const addComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !commentText.trim()) return;
    await apiFetch(`/community/posts/${post.id}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content: commentText.trim(), isAnonymous: true }),
    });
    setCommentText('');
    loadData();
  };

  const deleteComment = async (commentId: string) => {
    await apiFetch(`/community/comments/${commentId}`, { method: 'DELETE' });
    loadData();
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <button
          onClick={() => router.back()}
          className="mb-4 flex items-center gap-1.5 text-xs font-medium text-[#6B6570] hover:text-[#2D2A32]"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        {loading ? (
          <p className="text-sm text-[#6B6570]">Loading post...</p>
        ) : !post ? (
          <div className="rounded-3xl border border-[#E8E2D9] bg-white p-8 text-center text-sm text-[#6B6570]">
            Post not found.
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-[#E8E2D9] bg-white shadow-sm">
            {post.imageUrl && (
              <div className="bg-black/95">
                <img
                  src={getImageUrl(post.imageUrl)}
                  alt={post.topic}
                  className="mx-auto max-h-[70vh] w-full object-contain"
                />
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between text-xs text-[#7A7480]">
                <span className="font-semibold text-[#2D2A32]">{post.authorDisplayName}</span>
                <span className="rounded-full bg-[#F3EFF8] px-3 py-1 font-medium text-[#7C6A9A]">
                  {post.topic}
                </span>
              </div>

              <p className="mt-4 text-base leading-relaxed text-[#2D2A32]">{post.content}</p>

              <div className="mt-5 flex items-center gap-6 border-y border-[#EFECE6] py-3 text-xs text-[#7A7480]">
                <button
                  onClick={toggleLike}
                  className={`flex items-center gap-1.5 font-medium ${
                    post.likedByMe ? 'text-[#C85A5A]' : 'hover:text-[#2D2A32]'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-[#C85A5A]' : ''}`} />
                  <span>{post.likesCount} likes</span>
                </button>

                <span className="flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4 text-[#7C6A9A]" />
                  <span>{comments.length} comments</span>
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-start justify-between gap-3 rounded-2xl bg-[#FAF8F5] px-4 py-3 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#2D2A32]">{c.authorDisplayName}: </span>
                      <span className="text-[#3D3944]">{c.content}</span>
                    </div>
                    <button
                      onClick={() => deleteComment(c.id)}
                      title="Delete comment"
                      className="shrink-0 text-[#9E98A6] hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}

                <form onSubmit={addComment} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a supportive comment..."
                    className="flex-1 rounded-full bg-[#FAF8F5] px-4 py-2.5 text-xs outline-none focus:ring-1 focus:ring-[#7C6A9A]"
                  />
                  <button
                    type="submit"
                    className="flex items-center gap-1 rounded-full bg-[#7C6A9A] px-4 py-2.5 text-xs font-semibold text-white"
                  >
                    <Send className="h-3.5 w-3.5" /> Reply
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function PostDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF8F5] p-8 text-sm text-[#6B6570]">Loading post...</div>}>
      <PostDetailContent />
    </Suspense>
  );
}
