import React, { useState, useEffect } from 'react';
import { Search, Loader2, X } from 'lucide-react';
import { api } from '../utils/api';

export default function UserSearch({ onUserSelect, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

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
    }, 400); // 400ms debounce

    return () => clearTimeout(delayDebounce);
  }, [query]);
  
  return (
    <div className="w-full max-w-sm bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-4 shadow-xl select-none">
      <div className="flex items-center justify-between mb-3 border-b border-gray-100 dark:border-neutral-800 pb-2">
        <h3 className="text-sm font-bold text-gray-900 dark:text-neutral-100">Search Users</h3>
        {onClose && (
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="relative flex items-center border border-gray-300 dark:border-neutral-700 rounded-md bg-gray-50 dark:bg-neutral-800 focus-within:border-gray-400">
        <Search className="w-4 h-4 text-gray-400 ml-2 shrink-0" />
        <input
          type="text"
          placeholder="Type exact username (e.g. emma_watson)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full px-2 py-1.5 text-xs outline-none bg-transparent text-gray-900 dark:text-neutral-50"
        />
        {isLoading && <Loader2 className="w-4 h-4 animate-spin text-gray-400 mr-2 shrink-0" />}
      </div>

      <div className="mt-3 max-h-[220px] overflow-y-auto space-y-2 scrollbar-none">
        {query && results.length === 0 && !isLoading ? (
          <p className="text-xs text-gray-500 dark:text-neutral-400 text-center py-4">No user found matching "{query}".</p>
        ) : (
          results.map((user) => (
            <div
              key={user._id || user.id || user.username}
              onClick={() => onUserSelect(user.username)}
              className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-neutral-800 rounded-lg cursor-pointer transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-500 p-[1.5px] shrink-0">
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
                <p className="text-xs font-semibold text-gray-900 dark:text-neutral-100 truncate">{user.username}</p>
                <p className="text-[10px] text-gray-500 dark:text-neutral-400 truncate">{user.fullName || 'User Profile'}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
