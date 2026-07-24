import React, { useState, useEffect } from 'react';
import { X, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Smile, Trash2 } from 'lucide-react';
import { api } from '../utils/api';

const timeAgo = (dateStr) => {
  const date = new Date(dateStr);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);
  
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w`;
};

const PostDetailModal = ({ isOpen, onClose, postId, me, showToast, onPostUpdated }) => {
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  useEffect(() => {
    if (isOpen && postId) {
      fetchPostDetails();
    } else {
      setPost(null);
      setComments([]);
      setLoading(true);
      setShowOptions(false);
    }
  }, [isOpen, postId]);

  const fetchPostDetails = async () => {
    setLoading(true);
    try {
      const [postRes, commentsRes] = await Promise.all([
        api.getPost(postId),
        api.getPostComments(postId)
      ]);
      
      if (postRes.success) {
        setPost(postRes.data || postRes.post || postRes);
      }
      if (commentsRes.success) {
        setComments(commentsRes.data || commentsRes.comments || []);
      }
    } catch (error) {
      console.error(error);
      showToast('Failed to load post details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!post) return;
    const isLiked = post.likes?.includes(me?._id);
    
    // Optimistic update
    setPost(prev => ({
      ...prev,
      likes: isLiked 
        ? prev.likes.filter(id => id !== me?._id)
        : [...(prev.likes || []), me?._id]
    }));

    try {
      if (isLiked) {
        await api.unlikePost(postId);
      } else {
        await api.likePost(postId);
      }
      if (onPostUpdated) onPostUpdated();
    } catch (error) {
      // Revert on error
      setPost(prev => ({
        ...prev,
        likes: isLiked 
          ? [...(prev.likes || []), me?._id]
          : prev.likes.filter(id => id !== me?._id)
      }));
      showToast('Failed to like post', 'error');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await api.addComment(postId, { text: commentText });
      if (res.success) {
        setCommentText('');
        fetchPostDetails(); // Refresh comments
        if (onPostUpdated) onPostUpdated();
      }
    } catch (error) {
      showToast('Failed to add comment', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const res = await api.deleteComment(commentId);
      if (res.success) {
        setComments(prev => prev.filter(c => c._id !== commentId));
        showToast('Comment deleted');
      }
    } catch (error) {
      showToast('Failed to delete comment', 'error');
    }
  };

  const handleDeletePost = async () => {
    try {
      const res = await api.deletePost(postId);
      if (res.success) {
        showToast('Post deleted successfully');
        if (onPostUpdated) onPostUpdated();
        onClose();
      }
    } catch (error) {
      showToast('Failed to delete post', 'error');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 md:p-10 animate-fade-in" onClick={onClose}>
      <button className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-[60]">
        <X className="w-8 h-8" />
      </button>

      <div 
        className="bg-white dark:bg-neutral-900 w-full max-w-5xl h-full max-h-[90vh] md:h-[80vh] flex flex-col md:flex-row overflow-hidden rounded-xl shadow-2xl animate-scale-in relative z-50"
        onClick={(e) => e.stopPropagation()}
      >
        {loading ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-white"></div>
          </div>
        ) : !post ? (
          <div className="w-full h-full flex items-center justify-center text-gray-500">
            Post not found
          </div>
        ) : (
          <>
            {/* Image Section (Left on Desktop, Top on Mobile) */}
            <div className="w-full md:w-[60%] bg-black flex items-center justify-center h-[50vh] md:h-full shrink-0 border-r border-gray-200 dark:border-neutral-800">
              <img 
                src={post.image} 
                alt="Post content" 
                className="w-full h-full object-contain"
              />
            </div>

            {/* Details Section (Right on Desktop, Bottom on Mobile) */}
            <div className="w-full md:w-[40%] flex flex-col h-full bg-white dark:bg-neutral-900">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-neutral-800 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 cursor-pointer">
                    <img 
                      src={post.author?.profilePicture || '/default-avatar.png'} 
                      alt={post.author?.username} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center text-sm">
                    <span className="font-semibold text-gray-900 dark:text-neutral-50 hover:text-gray-500 cursor-pointer">
                      {post.author?.username}
                    </span>
                    {post.author?._id !== me?._id && (
                      <>
                        <span className="mx-1 text-gray-900 dark:text-neutral-50">•</span>
                        <button className="text-[#0095f6] hover:text-[#1877f2] font-semibold">
                          Follow
                        </button>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="relative">
                  <button onClick={() => setShowOptions(!showOptions)}>
                    <MoreHorizontal className="w-6 h-6 text-gray-900 dark:text-neutral-50" />
                  </button>
                  {showOptions && post.author?._id === me?._id && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-neutral-800 rounded-md shadow-lg py-1 z-10 border border-gray-200 dark:border-neutral-700">
                      <button 
                        onClick={handleDeletePost}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-neutral-700 font-semibold"
                      >
                        Delete Post
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Comments Area (Scrollable) */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {/* Caption */}
                {post.caption && (
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 shrink-0">
                      <img 
                        src={post.author?.profilePicture || '/default-avatar.png'} 
                        alt={post.author?.username} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-sm">
                      <span className="font-semibold text-gray-900 dark:text-neutral-50 mr-2">
                        {post.author?.username}
                      </span>
                      <span className="text-gray-900 dark:text-neutral-50 break-words">{post.caption}</span>
                      <div className="text-xs text-gray-500 dark:text-neutral-400 mt-1">
                        {timeAgo(post.createdAt)}
                      </div>
                    </div>
                  </div>
                )}

                {/* Comments List */}
                {comments.map((comment) => (
                  <div key={comment._id} className="flex gap-3 group">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 shrink-0 mt-1">
                      <img 
                        src={comment.author?.profilePicture || '/default-avatar.png'} 
                        alt={comment.author?.username} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 text-sm">
                      <span className="font-semibold text-gray-900 dark:text-neutral-50 mr-2">
                        {comment.author?.username}
                      </span>
                      <span className="text-gray-900 dark:text-neutral-50 break-words">{comment.text}</span>
                      <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-neutral-400 mt-1">
                        <span>{timeAgo(comment.createdAt)}</span>
                        {comment.likes?.length > 0 && <span>{comment.likes.length} likes</span>}
                        <button className="font-semibold hover:text-gray-400">Reply</button>
                        {(comment.author?._id === me?._id || post.author?._id === me?._id) && (
                          <button 
                            onClick={() => handleDeleteComment(comment._id)}
                            className="hidden group-hover:block hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <button className="self-center p-2">
                      <Heart className="w-3 h-3 text-gray-400 hover:text-gray-600" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Actions Section */}
              <div className="border-t border-gray-200 dark:border-neutral-800 p-4 shrink-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-4">
                    <button onClick={handleLike} className="hover:opacity-60 transition-opacity">
                      <Heart 
                        className={`w-6 h-6 ${post.likes?.includes(me?._id) ? 'fill-red-500 text-red-500 animate-like-pop' : 'text-gray-900 dark:text-neutral-50'}`} 
                      />
                    </button>
                    <button className="hover:opacity-60 transition-opacity">
                      <MessageCircle className="w-6 h-6 text-gray-900 dark:text-neutral-50 hover:scale-110 transition-transform" />
                    </button>
                    <button className="hover:opacity-60 transition-opacity">
                      <Send className="w-6 h-6 text-gray-900 dark:text-neutral-50 hover:scale-110 transition-transform" />
                    </button>
                  </div>
                  <button className="hover:opacity-60 transition-opacity">
                    <Bookmark className="w-6 h-6 text-gray-900 dark:text-neutral-50 hover:scale-110 transition-transform" />
                  </button>
                </div>
                
                <div className="font-semibold text-sm text-gray-900 dark:text-neutral-50 mb-1">
                  {post.likes?.length || 0} likes
                </div>
                <div className="text-xs text-gray-500 dark:text-neutral-400 uppercase">
                  {timeAgo(post.createdAt)}
                </div>
              </div>

              {/* Add Comment Input */}
              <div className="border-t border-gray-200 dark:border-neutral-800 p-4 shrink-0">
                <form onSubmit={handleAddComment} className="flex items-center gap-3 relative">
                  <button type="button" className="text-gray-900 dark:text-neutral-50 hover:text-gray-500">
                    <Smile className="w-6 h-6" />
                  </button>
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    className="flex-1 bg-transparent border-none focus:ring-0 outline-none text-sm text-gray-900 dark:text-neutral-50 placeholder-gray-500 dark:placeholder-neutral-400"
                  />
                  <button 
                    type="submit"
                    disabled={!commentText.trim() || isSubmitting}
                    className="text-[#0095f6] font-semibold text-sm hover:text-[#1877f2] disabled:opacity-50 transition-colors"
                  >
                    Post
                  </button>
                </form>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PostDetailModal;
