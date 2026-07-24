import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Loader2, TrendingUp, Flame } from 'lucide-react';
import { api } from '../utils/api';
import PostDetailModal from './PostDetailModal';

const Explore = ({ me, showToast }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPostId, setSelectedPostId] = useState(null);

  useEffect(() => {
    fetchTrendingPosts();
  }, []);

  const fetchTrendingPosts = async () => {
    setLoading(true);
    try {
      // First try the explore endpoint (already sorts by most likes in backend)
      let res = await api.getExplore();
      let extractedPosts = res.data?.data || res.data?.posts || res.data || [];
      
      // If explore returns nothing, fallback to all posts
      if (!extractedPosts || extractedPosts.length === 0) {
        res = await api.getAllPosts();
        extractedPosts = res.data?.data || res.data?.posts || res.data || [];
      }

      // Sort by likes count (most liked first) to show trending
      extractedPosts.sort((a, b) => {
        const aLikes = a.likes?.length || 0;
        const bLikes = b.likes?.length || 0;
        return bLikes - aLikes;
      });
      
      setPosts(extractedPosts);
    } catch (error) {
      console.error(error);
      showToast('Failed to load trending content', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Helper to determine grid span based on index for Instagram-style layout
  const getGridClass = (index) => {
    const pattern = index % 12;
    if (pattern === 0 || pattern === 7) {
      return 'col-span-2 row-span-2';
    }
    return 'col-span-1 row-span-1';
  };

  return (
    <div className="max-w-5xl mx-auto pt-2 px-2 md:px-4 pb-20 md:pb-4 space-y-4">
      {/* Trending Header */}
      <div className="flex items-center gap-2 px-1">
        <div className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-rose-500 text-white px-4 py-2 rounded-full shadow-lg">
          <Flame className="w-4 h-4" />
          <span className="text-xs font-bold tracking-wide">Trending Posts</span>
        </div>
        <div className="flex-1 h-px bg-gradient-to-r from-gray-200 dark:from-neutral-800 to-transparent" />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-3 gap-1 md:gap-4 auto-rows-[120px] md:auto-rows-[300px]">
          {[...Array(12)].map((_, i) => (
            <div 
              key={i} 
              className={`bg-gray-200 dark:bg-neutral-800 animate-shimmer rounded-lg ${getGridClass(i)}`}
            />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500 dark:text-neutral-400">
          <TrendingUp className="w-16 h-16 mb-3 stroke-[1]" />
          <p className="text-sm font-semibold">No trending posts yet</p>
          <p className="text-xs mt-1">Posts with the most likes will appear here</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1 md:gap-4 auto-rows-[120px] md:auto-rows-[300px]">
          {posts.map((post, index) => (
            <div 
              key={post._id} 
              className={`relative group cursor-pointer overflow-hidden bg-gray-100 dark:bg-neutral-800 rounded-md md:rounded-lg ${getGridClass(index)}`}
              onClick={() => setSelectedPostId(post._id)}
            >
              <img 
                src={post.image} 
                alt={post.caption || 'Trending post'} 
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              
              {/* Trending badge on top posts */}
              {index < 3 && (
                <div className="absolute top-2 left-2 bg-gradient-to-r from-orange-500 to-rose-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-md flex items-center gap-1 z-10">
                  <Flame className="w-3 h-3" />
                  #{index + 1}
                </div>
              )}
              
              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 md:gap-6 z-10 select-none">
                <div className="flex items-center gap-1.5 text-white font-semibold text-xs md:text-sm">
                  <Heart className="w-5 h-5 fill-white" />
                  <span>{(post.likes?.length || 0).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1.5 text-white font-semibold text-xs md:text-sm">
                  <MessageCircle className="w-5 h-5 fill-white" />
                  <span>{(post.comments?.length || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Post Modal */}
      <PostDetailModal 
        isOpen={!!selectedPostId} 
        onClose={() => setSelectedPostId(null)}
        postId={selectedPostId}
        me={me}
        showToast={showToast}
        onPostUpdated={fetchTrendingPosts}
      />
    </div>
  );
};

export default Explore;
