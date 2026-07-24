import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Search, User, Loader2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import PostDetailModal from './PostDetailModal';

const Explore = ({ me, showToast }) => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPostId, setSelectedPostId] = useState(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedUser, setSearchedUser] = useState(null);
  const [isSearchingUser, setIsSearchingUser] = useState(false);
  const [searchError, setSearchError] = useState(false);

  useEffect(() => {
    fetchExplorePosts();
  }, []);

  const fetchExplorePosts = async () => {
    setLoading(true);
    try {
      let res = await api.getExplore();
      let extractedPosts = res.data?.data || res.data?.posts || res.data || [];
      
      if (!extractedPosts || extractedPosts.length === 0) {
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

  // Debounced search for username profile
  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      setSearchedUser(null);
      setSearchError(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchingUser(true);
      setSearchError(false);
      try {
        const res = await api.getProfile(q);
        const userData = res.data || res.user || res;
        if (userData && (userData.username || userData._id)) {
          setSearchedUser(userData);
        } else {
          setSearchedUser(null);
          setSearchError(true);
        }
      } catch (err) {
        setSearchedUser(null);
        setSearchError(true);
      } finally {
        setIsSearchingUser(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Filter posts by search query (author username or caption match)
  const filteredPosts = searchQuery.trim()
    ? posts.filter(post => {
        const q = searchQuery.toLowerCase();
        const authorName = post.author?.username?.toLowerCase() || '';
        const caption = post.caption?.toLowerCase() || '';
        return authorName.includes(q) || caption.includes(q);
      })
    : posts;

  // Helper to determine grid span based on index
  const getGridClass = (index) => {
    const pattern = index % 12;
    if (pattern === 3 || pattern === 11) {
      return 'col-span-2 row-span-2';
    }
    return 'col-span-1 row-span-1';
  };

  return (
    <div className="max-w-5xl mx-auto pt-2 px-2 md:px-4 pb-20 md:pb-4 space-y-4">
      {/* Search Header Bar */}
      <div className="relative max-w-md mx-auto">
        <div className="relative flex items-center border border-gray-300 dark:border-neutral-800 rounded-xl bg-gray-100 dark:bg-neutral-900 focus-within:border-gray-400 dark:focus-within:border-neutral-600 transition-colors shadow-sm">
          <Search className="w-4 h-4 text-gray-400 ml-3 shrink-0" />
          <input
            type="text"
            placeholder="Search username or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 text-xs outline-none bg-transparent text-gray-900 dark:text-neutral-50"
          />
          {searchQuery && (
            <button 
              onClick={() => { setSearchQuery(''); setSearchedUser(null); }}
              className="p-1 mr-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {isSearchingUser && <Loader2 className="w-4 h-4 animate-spin text-gray-400 mr-3 shrink-0" />}
        </div>

        {/* Search Results Dropdown / Card */}
        {searchQuery.trim() && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-3 shadow-2xl z-30 animate-fade-in-up">
            {isSearchingUser ? (
              <div className="flex justify-center py-3">
                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
              </div>
            ) : searchedUser ? (
              <div 
                onClick={() => navigate(`/${searchedUser.username}`)}
                className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-neutral-800/80 rounded-lg cursor-pointer transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-yellow-400 to-purple-600 p-[1.5px] shrink-0">
                  <div className="w-full h-full rounded-full bg-white dark:bg-neutral-900 p-[1px]">
                    {searchedUser.profilePicture ? (
                      <img src={searchedUser.profilePicture} alt={searchedUser.username} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <div className="w-full h-full rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-gray-700 dark:text-gray-300 text-xs">
                        {searchedUser.username?.[0]?.toUpperCase() || 'U'}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900 dark:text-neutral-50 truncate">{searchedUser.username}</p>
                  <p className="text-[11px] text-gray-500 dark:text-neutral-400 truncate">{searchedUser.fullName || 'User Profile'}</p>
                </div>
                <span className="text-[11px] text-[#0095f6] font-semibold">View Profile</span>
              </div>
            ) : (
              <p className="text-xs text-gray-500 dark:text-neutral-400 text-center py-2">
                No user account matching "{searchQuery}"
              </p>
            )}
          </div>
        )}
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
      ) : filteredPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-500 dark:text-neutral-400">
          <p className="text-sm font-semibold">No posts found</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1 md:gap-4 auto-rows-[120px] md:auto-rows-[300px]">
          {filteredPosts.map((post, index) => (
            <div 
              key={post._id} 
              className={`relative group cursor-pointer overflow-hidden bg-gray-100 dark:bg-neutral-800 rounded-md md:rounded-lg ${getGridClass(index)}`}
              onClick={() => setSelectedPostId(post._id)}
            >
              <img 
                src={post.image} 
                alt={post.caption || 'Explore post'} 
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              
              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 md:gap-6 z-10 select-none">
                <div className="flex items-center gap-1.5 text-white font-semibold text-xs md:text-sm">
                  <Heart className="w-5 h-5 fill-white" />
                  <span>{post.likes?.length || 0}</span>
                </div>
                <div className="flex items-center gap-1.5 text-white font-semibold text-xs md:text-sm">
                  <MessageCircle className="w-5 h-5 fill-white" />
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
