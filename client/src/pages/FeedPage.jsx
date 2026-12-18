import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Heart, MessageSquare, Send, Sparkles, ArrowRight } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatRelativeDate } from '../utils/formatters';

export default function FeedPage() {
  const { user, counts, pushToast, openAuthModal } = useAuth();
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [commentText, setCommentText] = useState({});

  useEffect(() => {
    api.getFeed().then((d) => setPosts(d.posts || []));
  }, [user?._id]);

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!user) {
      openAuthModal('login');
      return;
    }
    if (!newPost.trim()) return;
    try {
      const res = await api.createPost({ content: newPost });
      setPosts((prev) => [res.post, ...prev]);
      setNewPost('');
      pushToast({ tone: 'emerald', title: 'Post shared to your network' });
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    }
  };

  const handleLike = async (postId) => {
    if (!user) {
      openAuthModal('login');
      return;
    }
    const res = await api.likePost(postId);
    setPosts((prev) =>
      prev.map((p) => (p._id === postId ? { ...p, likes: res.likes, likedByMe: res.likedByMe } : p))
    );
  };

  const handleComment = async (postId) => {
    if (!user) {
      openAuthModal('login');
      return;
    }
    const text = (commentText[postId] || '').trim();
    if (!text) return;
    const res = await api.commentPost(postId, text);
    setPosts((prev) => prev.map((p) => (p._id === postId ? { ...p, comments: res.comments } : p)));
    setCommentText((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Candidate Mini-Card */}
      <aside className="lg:col-span-4 space-y-4">
        {user ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
            <div className="h-16 bg-gradient-to-r from-linkedin-blue to-indigo-600" />
            <div className="px-5 pb-5 -mt-7">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-2xl object-cover border-4 border-white shadow bg-white"
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white font-display font-bold text-lg flex items-center justify-center border-4 border-white shadow">
                  {user.avatarInitials || 'LI'}
                </div>
              )}
              <h2 className="font-display font-bold text-base text-slate-900 mt-2">{user.name}</h2>
              <p className="text-xs text-slate-600 mt-0.5">{user.headline}</p>

              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs">
                <Link
                  to="/jobs/applications"
                  className="flex items-center justify-between text-slate-700 hover:text-linkedin-blue font-semibold"
                >
                  <span>Active Applications</span>
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-linkedin-blue tabular-nums">
                    {counts.activeCount}
                  </span>
                </Link>
                <Link
                  to="/jobs/applications"
                  className="flex items-center justify-between text-slate-700 hover:text-amber-700 font-semibold"
                >
                  <span>Incomplete / Ending Starred</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 tabular-nums">
                    {(counts.incompleteCount || 0) + (counts.starredEndingCount || 0)}
                  </span>
                </Link>
              </div>

              <Link
                to="/jobs/ai-matches"
                className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-linkedin-blueSoft text-linkedin-blue py-2 text-xs font-bold hover:bg-linkedin-blue hover:text-white transition"
              >
                <Sparkles className="w-3.5 h-3.5" /> Open AI Job Matches
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-slate-900">Join LinkedIn Jobs Hub</h2>
            <p className="text-xs text-slate-600">
              Create your candidate account to post updates, track applications in 1 click, and get AI shortlist predictions.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="flex-1 rounded-xl bg-linkedin-blue py-2 text-xs font-bold text-white hover:bg-linkedin-blueDark"
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Sign In
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Main Feed */}
      <section className="lg:col-span-8 space-y-4">
        <form
          onSubmit={handlePublish}
          className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 space-y-3"
        >
          <textarea
            rows={2}
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="Share a project update, hiring shoutout, or career milestone..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm focus:bg-white focus:border-linkedin-blue focus:outline-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-linkedin-blue px-4 py-2 text-xs font-bold text-white hover:bg-linkedin-blueDark"
            >
              <Send className="w-3.5 h-3.5" /> Post Update
            </button>
          </div>
        </form>

        {posts.map((post) => (
          <article
            key={post._id}
            className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 space-y-3"
          >
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                style={{ backgroundColor: post.authorBg || '#0A66C2' }}
              >
                {post.authorInitials}
              </div>
              <div>
                <p className="font-display font-bold text-sm text-slate-900">{post.authorName}</p>
                <p className="text-xs text-slate-500">
                  {post.authorTitle}
                  {post.authorCompany ? ` at ${post.authorCompany}` : ''} · {formatRelativeDate(post.createdAt)}
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-800 leading-relaxed">{post.content}</p>

            {post.relatedJobId && (
              <Link
                to="/jobs"
                className="flex items-center justify-between rounded-xl border border-linkedin-blue/20 bg-linkedin-blueSoft/60 px-4 py-3 hover:bg-linkedin-blueSoft transition"
              >
                <div className="flex items-center gap-3">
                  <Briefcase className="w-4 h-4 text-linkedin-blue" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">{post.relatedJobId.title}</p>
                    <p className="text-[11px] text-slate-600">
                      {post.relatedJobId.company} · {post.relatedJobId.workMode} · {post.relatedJobId.salaryLabel}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-linkedin-blue">
                  View Role <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            )}

            <div className="flex items-center gap-4 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleLike(post._id)}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  post.likedByMe ? 'text-rose-600' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-rose-500' : ''}`} />
                {post.likes} Likes
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <MessageSquare className="w-4 h-4" /> {post.comments?.length || 0} Comments
              </span>
            </div>

            {post.comments?.length > 0 && (
              <div className="space-y-2 pt-2">
                {post.comments.map((c, i) => (
                  <div key={i} className="rounded-xl bg-slate-50 px-3 py-2 text-xs">
                    <span className="font-bold text-slate-900">{c.author}: </span>
                    <span className="text-slate-700">{c.text}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <input
                value={commentText[post._id] || ''}
                onChange={(e) => setCommentText((prev) => ({ ...prev, [post._id]: e.target.value }))}
                placeholder="Add a comment..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-linkedin-blue focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleComment(post._id)}
                className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Reply
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
