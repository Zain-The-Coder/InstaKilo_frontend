import React, { useState, useEffect, useRef } from 'react';
import { Heart, MessageCircle, Send, Smile, Loader2, MoreHorizontal, Bookmark } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { useSocket } from '../utils/SocketContext';
import StoryViewer from './StoryViewer';
import PostDetailModal from './PostDetailModal';

const timeAgo = (dateStr) => {
  const seconds = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (seconds < 60) return 'now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w`;
};

export default function Feed({ me, showToast }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { onlineUsers } = useSocket();

  const isUserOnline = (userId) => onlineUsers.includes(userId?.toString());

  const [followingPosts, setFollowingPosts] = useState([]);
  const [otherPosts, setOtherPosts] = useState([]);
  const [storyGroups, setStoryGroups] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [isLoadingFeed, setIsLoadingFeed] = useState(true);
  const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(false);
  const [isStoryUploading, setIsStoryUploading] = useState(false);

  const [selectedPostId, setSelectedPostId] = useState(null);
  const [storyViewerOpen, setStoryViewerOpen] = useState(false);
  const [storyInitialIndex, setStoryInitialIndex] = useState(0);
  const [commentInputs, setCommentInputs] = useState({});
  const [postMenuOpen, setPostMenuOpen] = useState(null);
  const [editingPostId, setEditingPostId] = useState(null);
  const [editCaption, setEditCaption] = useState('');
  const [savedPostIds, setSavedPostIds] = useState(new Set());

  // Track double tap
  const lastTapRef = useRef({});

  useEffect(() => {
    loadFeed();
    loadStories();
    loadSavedPosts();
    if (me?.username) {
      loadSuggestions(me.username);
    }
  }, [me]);

  const loadFeed = async () => {
    setIsLoadingFeed(true);
    try {
      // 1. Fetch following posts (feed)
      const feedData = await api.getFeed().catch(() => ({ data: [] }));
      const feedList = feedData.data || feedData.posts || feedData || [];

      // 2. Fetch all posts
      const allData = await api.getAllPosts().catch(() => ({ data: [] }));
      const allList = allData.data || allData.posts || allData || [];

      // 3. Filter out feed posts from all posts to get "other posts"
      const feedIds = new Set(feedList.map(p => p._id));
      const otherList = allList.filter(p => !feedIds.has(p._id));

      setFollowingPosts(feedList);
      setOtherPosts(otherList);
    } catch (err) {
      console.error('Failed to load feed:', err);
      showToast('Failed to load feed', 'error');
    } finally {
      setIsLoadingFeed(false);
    }
  };

  const loadStories = async () => {
    try {
      const data = await api.getStoryFeed();
      const fetchedStoryGroups = data.data || data.stories || data || [];
      setStoryGroups(fetchedStoryGroups);
    } catch (err) {
      console.error('Failed to load stories:', err);
    }
  };

  const loadSuggestions = async (userId) => {
    if (!userId) return;
    setIsSuggestionsLoading(true);
    try {
      const data = await api.getSuggestions(userId);
      setSuggestions(data.data || data.suggestions || data || []);
    } catch (err) {
      console.error('Suggestions load failed:', err);
    } finally {
      setIsSuggestionsLoading(false);
    }
  };

  const loadSavedPosts = async () => {
    try {
      const data = await api.getSavedPosts();
      const saved = data.data || data.savedPosts || data || [];
      const ids = new Set(saved.map(p => p._id || p));
      setSavedPostIds(ids);
    } catch (err) {
      // Saved posts endpoint might not exist yet, silently fail
    }
  };

  const handleSavePost = async (postId) => {
    const isSaved = savedPostIds.has(postId);
    // Optimistic update
    setSavedPostIds(prev => {
      const next = new Set(prev);
      if (isSaved) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      return next;
    });
    try {
      if (isSaved) {
        await api.unsavePost(postId);
      } else {
        await api.savePost(postId);
      }
    } catch (err) {
      // Revert on error
      setSavedPostIds(prev => {
        const next = new Set(prev);
        if (isSaved) {
          next.add(postId);
        } else {
          next.delete(postId);
        }
        return next;
      });
      showToast(isSaved ? 'Failed to unsave' : 'Failed to save', 'error');
    }
  };

  const handleFollow = async (username) => {
    try {
      await api.follow(username);
      showToast(`Followed ${username}`, 'success');
      setSuggestions(prev => prev.filter(u => u.username !== username));
    } catch (err) {
      showToast('Failed to follow', 'error');
    }
  };

  const handleStoryUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsStoryUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      await api.createStory(formData);
      showToast('Story added!', 'success');
      loadStories();
    } catch (err) {
      console.error('Failed to create story:', err);
      showToast('Failed to upload story', 'error');
    } finally {
      setIsStoryUploading(false);
      e.target.value = null; // reset
    }
  };

  const openStoryViewer = (index) => {
    setStoryInitialIndex(index);
    setStoryViewerOpen(true);
  };

  const isPostLikedByMe = (post) => {
    if (!me) return false;
    const myId = me._id || me.id;
    return post.likes?.some(l => (l._id || l) === myId);
  };

  const handleLikePost = async (postId, currentlyLiked) => {
    // Optimistic update
    const myId = me?._id || me?.id;
    const updater = (p) => {
      let newLikes = [...(p.likes || [])];
      if (currentlyLiked) {
        newLikes = newLikes.filter(l => (l._id || l) !== myId);
      } else {
        newLikes.push(myId);
      }
      return { ...p, likes: newLikes };
    };

    setFollowingPosts(prev => prev.map(p => p._id === postId ? updater(p) : p));
    setOtherPosts(prev => prev.map(p => p._id === postId ? updater(p) : p));

    try {
      if (currentlyLiked) {
        await api.unlikePost(postId);
      } else {
        await api.likePost(postId);
      }
    } catch (err) {
      // Revert on error
      loadFeed();
      showToast('Action failed', 'error');
    }
  };

  const handleImageDoubleTap = (postId, e) => {
    const now = Date.now();
    const lastTap = lastTapRef.current[postId] || 0;
    if (now - lastTap < 300) {
      // It's a double tap
      const post = followingPosts.find(p => p._id === postId) || otherPosts.find(p => p._id === postId);
      if (post && !isPostLikedByMe(post)) {
        handleLikePost(postId, false);
      }
      // Show heart burst animation
      const icon = document.createElement('div');
      icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-heart"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
      icon.className = 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-heart-burst drop-shadow-xl pointer-events-none z-10';
      e.currentTarget.appendChild(icon);
      setTimeout(() => {
        if (e.currentTarget.contains(icon)) {
          e.currentTarget.removeChild(icon);
        }
      }, 1000);
      lastTapRef.current[postId] = 0;
    } else {
      lastTapRef.current[postId] = now;
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await api.deletePost(postId);
      setFollowingPosts(prev => prev.filter(p => p._id !== postId));
      setOtherPosts(prev => prev.filter(p => p._id !== postId));
      showToast('Post deleted', 'success');
      setPostMenuOpen(null);
    } catch (err) {
      showToast('Failed to delete post', 'error');
    }
  };

  const handleEditPost = async (postId) => {
    try {
      const updated = await api.editPost(postId, { caption: editCaption });
      const updater = (p) => ({ ...p, caption: editCaption });
      setFollowingPosts(prev => prev.map(p => p._id === postId ? updater(p) : p));
      setOtherPosts(prev => prev.map(p => p._id === postId ? updater(p) : p));
      setEditingPostId(null);
      showToast('Post updated', 'success');
    } catch (err) {
      showToast('Failed to update post', 'error');
    }
  };

  const handleAddComment = async (postId, e) => {
    e.preventDefault();
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    try {
      const res = await api.addComment(postId, { text });
      const newComment = res.data || res.comment || { _id: Date.now(), text, author: me, createdAt: new Date().toISOString() };
      
      const updater = (p) => ({ ...p, comments: [...(p.comments || []), newComment] });
      setFollowingPosts(prev => prev.map(p => p._id === postId ? updater(p) : p));
      setOtherPosts(prev => prev.map(p => p._id === postId ? updater(p) : p));
      setCommentInputs(prev => ({ ...prev, [postId]: '' }));
    } catch (err) {
      showToast('Failed to post comment', 'error');
    }
  };

  const renderPostCard = (post) => {
    const isLiked = isPostLikedByMe(post);
    const myId = me?._id || me?.id;
    const isMyPost = (post.author?._id || post.author) === myId;
    const authorUser = post.author || {};
    const commentsCount = post.comments?.length || 0;

    return (
      <article key={post._id} className="border border-gray-200 dark:border-neutral-800 rounded-lg bg-white dark:bg-neutral-900 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-3 relative">
          <div className="flex items-center gap-2">
            <div 
              onClick={() => navigate(`/${authorUser.username}`)}
              className="relative cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-purple-600 p-[1.5px]">
                <div className="w-full h-full rounded-full bg-white dark:bg-neutral-950 p-[1px]">
                  {authorUser.profilePicture ? (
                    <img src={authorUser.profilePicture} alt="avatar" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <div className="w-full h-full rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-gray-700 dark:text-gray-300 text-xs uppercase">
                      {authorUser.username?.[0] || 'U'}
                    </div>
                  )}
                </div>
              </div>
              {isUserOnline(authorUser._id) && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-white dark:border-neutral-950" title="Active now"></span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <span 
                onClick={() => navigate(`/${authorUser.username}`)}
                className="text-xs font-semibold hover:underline cursor-pointer text-gray-900 dark:text-neutral-100"
              >
                {authorUser.username}
              </span>
              <span className="text-[10px] text-gray-500">• {timeAgo(post.createdAt)}</span>
            </div>
          </div>
          <MoreHorizontal 
            className="w-5 h-5 text-gray-500 cursor-pointer" 
            onClick={() => setPostMenuOpen(postMenuOpen === post._id ? null : post._id)}
          />

          {/* 3-dot Menu Dropdown */}
          {postMenuOpen === post._id && (
            <div className="absolute right-3 top-10 w-32 bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded shadow-lg z-20 text-sm overflow-hidden animate-scale-in">
              {isMyPost ? (
                <>
                  <button 
                    className="w-full text-left px-4 py-2 text-red-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-semibold cursor-pointer"
                    onClick={() => handleDeletePost(post._id)}
                  >
                    Delete
                  </button>
                  <button 
                    className="w-full text-left px-4 py-2 text-gray-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                    onClick={() => {
                      setEditingPostId(post._id);
                      setEditCaption(post.caption || '');
                      setPostMenuOpen(null);
                    }}
                  >
                    Edit
                  </button>
                </>
              ) : (
                <button className="w-full text-left px-4 py-2 text-red-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-semibold cursor-pointer">
                  Report
                </button>
              )}
              <button 
                className="w-full text-left px-4 py-2 text-gray-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer border-t border-gray-200 dark:border-neutral-800"
                onClick={() => setPostMenuOpen(null)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Photo */}
        <div 
          className="w-full aspect-auto bg-neutral-100 dark:bg-neutral-800 relative select-none cursor-pointer overflow-hidden"
          onClick={(e) => handleImageDoubleTap(post._id, e)}
        >
          {post.image ? (
            <img src={post.image} alt="post" className="w-full h-full object-cover max-h-[600px]" />
          ) : (
            <div className="w-full aspect-square flex items-center justify-center text-gray-400">No Image</div>
          )}
        </div>

        {/* Actions */}
        <div className="p-3">
          <div className="flex justify-between items-center mb-2.5">
            <div className="flex gap-4 text-gray-800 dark:text-neutral-200">
              <button onClick={() => handleLikePost(post._id, isLiked)} className="cursor-pointer">
                <Heart className={`w-6 h-6 transition-colors ${isLiked ? 'fill-red-500 text-red-500 animate-like-pop scale-110' : 'hover:text-gray-500'}`} />
              </button>
              <MessageCircle onClick={() => setSelectedPostId(post._id)} className="w-6 h-6 cursor-pointer hover:text-gray-500" />
              <Send className="w-6 h-6 cursor-pointer hover:text-gray-500" />
            </div>
            <Bookmark 
              onClick={() => handleSavePost(post._id)}
              className={`w-6 h-6 cursor-pointer transition-colors ${savedPostIds.has(post._id) ? 'fill-gray-900 dark:fill-neutral-100 text-gray-900 dark:text-neutral-100' : 'text-gray-800 dark:text-neutral-200 hover:text-gray-500'}`} 
            />
          </div>

          <p className="text-xs font-bold text-gray-900 dark:text-neutral-100">{(post.likes?.length || 0).toLocaleString()} likes</p>
          
          {/* Caption */}
          {editingPostId === post._id ? (
            <div className="mt-2 flex gap-2">
              <input 
                type="text" 
                value={editCaption} 
                onChange={(e) => setEditCaption(e.target.value)} 
                className="flex-1 border border-gray-300 dark:border-neutral-700 rounded px-2 py-1 text-xs bg-transparent"
                autoFocus
              />
              <button onClick={() => handleEditPost(post._id)} className="text-xs font-bold text-[#0095f6]">Save</button>
              <button onClick={() => setEditingPostId(null)} className="text-xs text-gray-500">Cancel</button>
            </div>
          ) : (
            post.caption && (
              <p className="text-xs mt-1.5 leading-relaxed text-gray-900 dark:text-neutral-100 break-words">
                <span 
                  onClick={() => navigate(`/${authorUser.username}`)}
                  className="font-semibold mr-1.5 hover:underline cursor-pointer"
                >
                  {authorUser.username}
                </span>
                {post.caption}
              </p>
            )
          )}

          {/* Comments Preview */}
          {commentsCount > 0 && (
            <button 
              onClick={() => setSelectedPostId(post._id)}
              className="text-[11px] text-gray-500 mt-1 hover:text-gray-700 dark:hover:text-gray-300 cursor-pointer block"
            >
              View all {commentsCount} comments
            </button>
          )}
          {post.comments?.slice(-2).map((comm, idx) => (
            <p key={comm._id || idx} className="text-xs mt-1 text-gray-900 dark:text-neutral-100">
              <span 
                onClick={() => navigate(`/${comm.author?.username}`)}
                className="font-semibold mr-1.5 hover:underline cursor-pointer"
              >
                {comm.author?.username}
              </span>
              {comm.text}
            </p>
          ))}
        </div>

        {/* Add Comment */}
        <form onSubmit={(e) => handleAddComment(post._id, e)} className="border-t border-gray-100 dark:border-neutral-800 px-3 py-2.5 flex items-center gap-2">
          <Smile className="w-5 h-5 text-gray-500 shrink-0" />
          <input
            type="text"
            placeholder="Add a comment..."
            value={commentInputs[post._id] || ''}
            onChange={(e) => setCommentInputs({ ...commentInputs, [post._id]: e.target.value })}
            className="flex-1 text-xs outline-none bg-transparent text-gray-900 dark:text-neutral-100 placeholder-gray-500"
          />
          <button
            type="submit"
            disabled={!commentInputs[post._id]?.trim()}
            className={`text-xs font-bold transition-all ${
              commentInputs[post._id]?.trim() ? 'text-[#0095f6] hover:text-blue-700 cursor-pointer' : 'text-blue-200 dark:text-blue-900/50'
            }`}
          >
            Post
          </button>
        </form>
      </article>
    );
  };

  // Skeleton Loader for Feed
  if (isLoadingFeed) {
    return (
      <div className="flex-1 flex flex-col lg:flex-row justify-center py-6 px-4 gap-8 overflow-y-auto bg-neutral-50 dark:bg-neutral-950">
        <div className="max-w-[470px] w-full space-y-6">
          <div className="flex gap-4 p-4 border border-gray-200 dark:border-neutral-800 rounded-lg overflow-x-hidden bg-white dark:bg-neutral-900 shrink-0">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex flex-col items-center gap-1 shrink-0">
                <div className="w-14 h-14 rounded-full bg-gray-200 dark:bg-neutral-800 animate-shimmer" />
              </div>
            ))}
          </div>
          {[1, 2, 3].map(i => (
            <div key={i} className="border border-gray-200 dark:border-neutral-800 rounded-lg bg-white dark:bg-neutral-900 overflow-hidden">
              <div className="p-3 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-neutral-800 animate-shimmer" />
                <div className="w-24 h-4 bg-gray-200 dark:bg-neutral-800 animate-shimmer rounded" />
              </div>
              <div className="w-full aspect-square bg-gray-200 dark:bg-neutral-800 animate-shimmer" />
              <div className="p-3 space-y-2">
                <div className="w-32 h-4 bg-gray-200 dark:bg-neutral-800 animate-shimmer rounded" />
                <div className="w-full h-4 bg-gray-200 dark:bg-neutral-800 animate-shimmer rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col lg:flex-row justify-center py-2 md:py-4 px-2 md:px-4 gap-8 overflow-y-auto bg-neutral-50 dark:bg-neutral-950">
      
      {/* Hidden file input for story upload */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleStoryUpload} 
        className="hidden" 
        accept="image/*"
      />

      <div className="max-w-[470px] w-full space-y-6">
        
        {/* Stories Bar */}
        <div className="flex gap-4 p-4 border border-gray-200 dark:border-neutral-800 rounded-lg overflow-x-auto bg-white dark:bg-neutral-900 shrink-0 scrollbar-none select-none">
          {/* Your Story */}
          <div 
            onClick={() => {
              const myId = me?._id || me?.id;
              const myGroupIdx = storyGroups.findIndex(g => {
                const authorId = g.user?._id || g.user?.id || g.user;
                return authorId === myId;
              });
              if (myGroupIdx !== -1) {
                openStoryViewer(myGroupIdx);
              } else {
                fileInputRef.current?.click();
              }
            }}
            className="flex flex-col items-center gap-1 shrink-0 cursor-pointer relative"
          >
            <div className={`w-14 h-14 rounded-full p-[2px] ${isStoryUploading ? 'bg-gray-200 animate-pulse' : 'bg-gray-200 dark:bg-neutral-800'}`}>
              <div className="w-full h-full rounded-full bg-white dark:bg-neutral-950 p-[2px]">
                {me?.profilePicture ? (
                  <img src={me.profilePicture} alt="me" className="w-full h-full rounded-full object-cover" />
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center font-bold text-white text-xs">
                    {me?.fullName ? me.fullName[0].toUpperCase() : (me?.username?.[0].toUpperCase() || 'Y')}
                  </div>
                )}
              </div>
            </div>
            {!isStoryUploading && (
              <div 
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="absolute bottom-4 right-0 w-4.5 h-4.5 bg-[#0095f6] rounded-full border-2 border-white dark:border-neutral-900 flex items-center justify-center text-white font-bold text-xs hover:scale-110 transition-transform"
                title="Upload story"
              >
                +
              </div>
            )}
            <span className="text-[10px] text-gray-500 dark:text-neutral-400 truncate w-14 text-center">Your Story</span>
          </div>

          {/* Other Stories */}
          {storyGroups.map((group, idx) => {
            const user = group.user || group.author || {};
            // check if all stories are viewed to decide ring color
            // Assuming we don't have fine-grained read status in this simplified version, default to rainbow
            return (
              <div 
                key={user._id || idx} 
                onClick={() => openStoryViewer(idx)}
                className="flex flex-col items-center gap-1 shrink-0 cursor-pointer"
              >
                <div className="relative">
                  <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600">
                    <div className="w-full h-full rounded-full bg-white dark:bg-neutral-950 p-[2px]">
                      {user.profilePicture ? (
                        <img src={user.profilePicture} alt={user.username} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <div className="w-full h-full rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center font-bold text-gray-700 dark:text-gray-300 text-xs uppercase">
                          {user.username?.[0] || 'U'}
                        </div>
                      )}
                    </div>
                  </div>
                  {isUserOnline(user._id) && (
                    <span className="absolute bottom-0 right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white dark:border-neutral-950" title="Active now"></span>
                  )}
                </div>
                <span className="text-[10px] text-gray-500 dark:text-neutral-400 truncate w-14 text-center">{user.username}</span>
              </div>
            );
          })}
        </div>

        {/* Posts Feed */}
        <div className="space-y-6">
          {/* 1. Followers and Following Posts */}
          {followingPosts.length > 0 ? (
            followingPosts.map(renderPostCard)
          ) : (
            <div className="text-center py-8 border border-gray-100 dark:border-neutral-800/50 rounded-xl bg-white dark:bg-neutral-900/50 p-4 select-none">
              <p className="text-xs font-semibold text-gray-500">No posts from people you follow yet.</p>
              <p className="text-[10px] text-gray-400 mt-1">Follow accounts to see their updates here!</p>
            </div>
          )}

          {/* See More Divider */}
          {otherPosts.length > 0 && (
            <div className="py-4 flex flex-col items-center">
              <div className="flex items-center w-full gap-4 px-2">
                <div className="flex-1 h-[1px] bg-gray-200 dark:bg-neutral-800"></div>
                <span className="text-[10px] font-bold text-gray-400 dark:text-neutral-500 uppercase tracking-widest whitespace-nowrap">
                  See More Posts
                </span>
                <div className="flex-1 h-[1px] bg-gray-200 dark:bg-neutral-800"></div>
              </div>
            </div>
          )}

          {/* 2. All Other/Suggested Posts */}
          {otherPosts.map(renderPostCard)}
        </div>
      </div>

      {/* Suggestions Panel */}
      <div className="hidden lg:block w-[320px] shrink-0 pt-4 space-y-6 select-none">
        {me && (
          <div className="flex items-center gap-4">
            <div 
              onClick={() => navigate('/me')}
              className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-400 to-indigo-500 flex items-center justify-center font-bold text-white text-lg shrink-0 cursor-pointer overflow-hidden"
            >
              {me.profilePicture ? (
                <img src={me.profilePicture} alt="me" className="w-full h-full object-cover" />
              ) : (
                me.fullName ? me.fullName[0].toUpperCase() : (me.username?.[0].toUpperCase() || 'Y')
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p 
                onClick={() => navigate('/me')}
                className="text-xs font-bold text-gray-900 dark:text-neutral-100 truncate hover:underline cursor-pointer"
              >
                {me.username}
              </p>
              <p className="text-xs text-gray-500 dark:text-neutral-400 truncate">{me.fullName}</p>
            </div>
            <button 
              onClick={() => navigate('/login')} // simple switch logic
              className="text-xs font-semibold text-[#0095f6] hover:text-blue-700 cursor-pointer"
            >
              Switch
            </button>
          </div>
        )}

        <div className="flex justify-between items-center text-xs">
          <span className="font-bold text-gray-500">Suggestions for you</span>
          <span className="font-bold text-gray-900 dark:text-neutral-100 cursor-pointer hover:text-gray-500">See All</span>
        </div>

        <div className="space-y-3">
          {isSuggestionsLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
            </div>
          ) : suggestions.length === 0 ? (
            <div className="text-xs text-gray-500 text-center py-4">No suggestions right now.</div>
          ) : (
            suggestions.map((suggest) => (
              <div key={suggest._id || suggest.username} className="flex items-center gap-3">
                <div className="relative cursor-pointer" onClick={() => navigate(`/${suggest.username}`)}>
                  <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-neutral-800 flex items-center justify-center text-xs font-bold text-gray-600 dark:text-gray-400 overflow-hidden">
                    {suggest.profilePicture ? (
                      <img src={suggest.profilePicture} alt="avatar" className="w-full h-full object-cover" />
                    ) : (
                      suggest.fullName ? suggest.fullName[0].toUpperCase() : (suggest.username?.[0].toUpperCase() || 'U')
                    )}
                  </div>
                  {isUserOnline(suggest._id) && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-white dark:border-neutral-950" title="Active now"></span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p 
                    onClick={() => navigate(`/${suggest.username}`)}
                    className="text-xs font-semibold text-gray-900 dark:text-neutral-100 truncate hover:underline cursor-pointer"
                  >
                    {suggest.username}
                  </p>
                  <p className="text-[10px] text-gray-500 dark:text-neutral-400 truncate">{suggest.fullName || 'Suggested account'}</p>
                </div>
                <button 
                  onClick={() => handleFollow(suggest.username)}
                  className="text-xs font-bold text-[#0095f6] hover:text-blue-900 cursor-pointer"
                >
                  Follow
                </button>
              </div>
            ))
          )}
        </div>

        <div className="text-[10px] text-gray-400 space-y-4">
          <p className="leading-snug">
            About • Help • Press • API • Jobs • Privacy • Terms • Locations • Language • Meta Verified
          </p>
          <p className="uppercase">© 2026 INSTAKILO FROM AG COMPUTERS</p>
        </div>
      </div>

      {/* Modals */}
      <PostDetailModal 
        isOpen={!!selectedPostId}
        postId={selectedPostId} 
        onClose={() => setSelectedPostId(null)} 
        me={me} 
        showToast={showToast} 
      />

      <StoryViewer 
        isOpen={storyViewerOpen}
        stories={storyGroups} 
        initialUserIndex={storyInitialIndex} 
        me={me}
        onClose={() => setStoryViewerOpen(false)} 
      />
    </div>
  );
}
