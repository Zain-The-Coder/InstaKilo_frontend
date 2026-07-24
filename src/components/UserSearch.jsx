import React, { useState, useEffect } from 'react';
import { Search, Loader2, X, Users } from 'lucide-react';
import { api } from '../utils/api';

export default function UserSearch({ onUserSelect, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [popularUsers, setPopularUsers] = useState([]);
  const [isLoadingPopular, setIsLoadingPopular] = useState(true);

  // Load popular users (most followers) on mount
  useEffect(() => {
    loadPopularUsers();
  }, []);

  const loadPopularUsers = async () => {
    setIsLoadingPopular(true);
    try {
      // Use explore or all posts to find users with the most followers
      const res = await api.getExplore();
      const posts = res.data?.data || res.data?.posts || res.data || [];
      
      // Extract unique authors and deduplicate
      const authorMap = new Map();
      posts.forEach(post => {
        const author = post.author;
        if (author && author.username && !authorMap.has(author.username)) {
          authorMap.set(author.username, author);
        }
      });

      // Also try getting suggestions to get more popular accounts
      try {
        const me = await api.getMe();
        const meData = me.data || me.user || me;
        if (meData?.username) {
          const suggestionsRes = await api.getSuggestions(meData.username);
          const suggestions = suggestionsRes.data || suggestionsRes.suggestions || suggestionsRes || [];
          suggestions.forEach(user => {
            if (user && user.username && !authorMap.has(user.username)) {
              authorMap.set(user.username, user);
            }
          });
        }
      } catch (e) {
        // Suggestions may fail, continue
      }

      // Fetch individual profiles to get real followers count
      const usernames = Array.from(authorMap.keys()).slice(0, 25); // Limit to 25 to avoid too many requests
      const profilePromises = usernames.map(async (username) => {
        try {
          const res = await api.getProfile(username);
          const profile = res.data || res.user || res;
          return profile;
        } catch {
          return authorMap.get(username); // fallback to what we already have
        }
      });

      const profiles = await Promise.all(profilePromises);
      
      // Sort by followers count (descending) — most followers first
      profiles.sort((a, b) => {
        const aFollowers = a?.followersCount || a?.followers?.length || 0;
        const bFollowers = b?.followersCount || b?.followers?.length || 0;
        return bFollowers - aFollowers;
      });

      // Filter valid users and store with follower count
      const validProfiles = profiles.filter(p => p && p.username);
      setPopularUsers(validProfiles.slice(0, 20)); // Top 20
    } catch (err) {
      console.error('Failed to load popular users:', err);
    } finally {
      setIsLoadingPopular(false);
    }
  };

  // Search by username
  useEffect(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      setResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsLoading(true);
      try {
        // Try getting direct user profile by username first
        const data = await api.getProfile(q);
        const user = data.data || data.user || data;
        if (user && (user.username || user._id)) {
          setResults([user]);
        } else {
          setResults([]);
        }
      } catch (err) {
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const displayUsers = query.trim() ? results : popularUsers;
  const isLoadingAny = query.trim() ? isLoading : isLoadingPopular;
  
  return (
    <div className="w-full h-full bg-white dark:bg-neutral-900 border-r border-gray-200 dark:border-neutral-800 p-4 shadow-xl select-none flex flex-col overflow-hidden">
      <div className="flex items-center justify-between mb-3 border-b border-gray-100 dark:border-neutral-800 pb-3">
        <h3 className="text-base font-bold text-gray-900 dark:text-neutral-100">Search</h3>
        {onClose && (
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="relative flex items-center border border-gray-300 dark:border-neutral-700 rounded-xl bg-gray-50 dark:bg-neutral-800 focus-within:border-gray-400 mb-4">
        <Search className="w-4 h-4 text-gray-400 ml-3 shrink-0" />
        <input
          type="text"
          placeholder="Search username..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
          className="w-full px-2 py-2 text-xs outline-none bg-transparent text-gray-900 dark:text-neutral-50"
        />
        {query && (
          <button onClick={() => setQuery('')} className="p-1 mr-1 text-gray-400 hover:text-gray-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        )}
        {isLoading && <Loader2 className="w-4 h-4 animate-spin text-gray-400 mr-2 shrink-0" />}
      </div>

      {/* Section Header */}
      {!query.trim() && (
        <div className="flex items-center gap-2 mb-3 px-1">
          <Users className="w-4 h-4 text-gray-400" />
          <span className="text-xs font-bold text-gray-500 dark:text-neutral-400">Popular Accounts</span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-1 scrollbar-none">
        {isLoadingAny ? (
          <div className="flex flex-col items-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            <p className="text-[10px] text-gray-400 mt-2">Loading...</p>
          </div>
        ) : displayUsers.length === 0 ? (
          <p className="text-xs text-gray-500 dark:text-neutral-400 text-center py-8">
            {query.trim() ? `No user found matching "${query}"` : 'No popular accounts found'}
          </p>
        ) : (
          displayUsers.map((user) => (
            <div
              key={user._id || user.id || user.username}
              onClick={() => onUserSelect(user.username)}
              className="flex items-center gap-3 p-2.5 hover:bg-gray-50 dark:hover:bg-neutral-800 rounded-xl cursor-pointer transition-colors"
            >
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-500 p-[1.5px] shrink-0">
                <div className="w-full h-full rounded-full bg-white dark:bg-neutral-900 p-[1px]">
                  {user.profilePicture ? (
                    <img src={user.profilePicture} alt={user.username} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <div className="w-full h-full rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-gray-700 dark:text-gray-300 text-xs">
                      {user.username?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-gray-900 dark:text-neutral-100 truncate">{user.username}</p>
                <p className="text-[11px] text-gray-500 dark:text-neutral-400 truncate">{user.fullName || 'User Profile'}</p>
              </div>
              {!query.trim() && (
                <span className="text-[10px] text-gray-400 dark:text-neutral-500 font-medium whitespace-nowrap">
                  {(() => {
                    const count = user.followersCount || user.followers?.length || 0;
                    if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
                    return count;
                  })()} followers
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
