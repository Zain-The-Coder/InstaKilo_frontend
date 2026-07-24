import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { api } from '../utils/api';
import PostDetailModal from './PostDetailModal';

const Explore = ({ me, showToast }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPostId, setSelectedPostId] = useState(null);

  useEffect(() => {
    fetchExplorePosts();
  }, []);

  const fetchExplorePosts = async () => {
    setLoading(true);
    try {
      let res = await api.getExplore();
      let extractedPosts = res.data?.data || res.data?.posts || res.data || [];
      
      if (!extractedPosts || extractedPosts.length === 0) {
        // Fallback if explore empty
        // Assuming getUserPosts with no args or similar gets feed/all
        res = await api.getFeed(1);
        extractedPosts = res.data?.data || res.data?.posts || res.data || [];
      }
      
      setPosts(extractedPosts);
    } catch (error) {
      console.error(error);
      showToast('Failed to load explore content', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Helper to determine grid span based on index
  const getGridClass = (index) => {
    // Pattern: 
    // 0, 1, 2: small
    // 3: large (col span 2, row span 2), 4, 5: small stacked next to it
    // 6, 7, 8: small
    // 9, 10: small stacked, 11: large
    const pattern = index % 12;
    
    if (pattern === 3) {
      return 'col-span-2 row-span-2';
    }
    if (pattern === 11) {
      return 'col-span-2 row-span-2';
    }
    
    return 'col-span-1 row-span-1';
  };

  return (
    <div className="max-w-5xl mx-auto p-1 md:p-4 pb-20 md:pb-4">
      {loading ? (
        <div className="grid grid-cols-3 gap-1 md:gap-4 auto-rows-[120px] md:auto-rows-[300px]">
          {[...Array(12)].map((_, i) => (
            <div 
              key={i} 
              className={`bg-gray-200 dark:bg-neutral-800 animate-shimmer ${getGridClass(i)}`}
            />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-gray-500 dark:text-neutral-400">No posts found</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1 md:gap-6 auto-rows-[120px] md:auto-rows-[300px]">
          {posts.map((post, index) => (
            <div 
              key={post._id} 
              className={`relative group cursor-pointer overflow-hidden bg-gray-100 dark:bg-neutral-800 ${getGridClass(index)}`}
              onClick={() => setSelectedPostId(post._id)}
            >
              <img 
                src={post.image} 
                alt={post.caption || 'Explore post'} 
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              
              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6 z-10">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <Heart className="w-6 h-6 fill-white" />
                  <span>{post.likes?.length || 0}</span>
                </div>
                <div className="flex items-center gap-2 text-white font-semibold">
                  <MessageCircle className="w-6 h-6 fill-white" />
                  <span>{post.comments?.length || 0}</span>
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
        onPostUpdated={fetchExplorePosts}
      />
    </div>
  );
};

export default Explore;
