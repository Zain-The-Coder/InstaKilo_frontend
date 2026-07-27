import React, { useState, useEffect } from 'react';
import { 
  Home as HomeIcon, Search, User, LogOut, Menu, Compass, SquarePlus, Heart, MessageSquare, Flame
} from 'lucide-react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { api } from '../utils/api';
import { useSocket } from '../utils/SocketContext';
import ThemeToggle from './ThemeToggle';
import UserSearch from './UserSearch';
import CreatePost from './CreatePost';

export default function Home({ onLogout, setMe, me, showToast }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);
  const { onlineUsers } = useSocket();
  const isMeOnline = onlineUsers.includes(me?._id || me?.id);

  // Load current user profile details
  const loadCurrentUser = async () => {
    try {
      const data = await api.getMe();
      const userData = data.data || data.user || data;
      setMe(userData);
    } catch (err) {
      console.error('Failed to load self user:', err);
    }
  };

  const checkNotifications = async () => {
    try {
      const res = await api.getNotifications();
      const list = res.data || res.notifications || res || [];
      const hasUnread = list.some(n => !n.isRead);
      setHasUnreadNotifications(hasUnread);
    } catch (e) {
      // Silently fail
    }
  };

  useEffect(() => {
    loadCurrentUser();
    checkNotifications();
    const interval = setInterval(checkNotifications, 15000); // Poll every 15s
    return () => clearInterval(interval);
  }, []);

  // Clear unread dot immediately if user navigates to notifications
  useEffect(() => {
    if (location.pathname === '/notifications') {
      setHasUnreadNotifications(false);
    }
  }, [location.pathname]);

  const handleUserSelect = (username) => {
    navigate(`/${username}`);
    setSearchOpen(false);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950 text-gray-900 dark:text-neutral-100 flex flex-col md:flex-row w-full max-w-[1400px] mx-auto transition-colors duration-200">
      
      {/* Sidebar Navigation */}
      <aside className="hidden md:flex flex-col w-[240px] border-r border-gray-200 dark:border-neutral-800 h-screen sticky top-0 p-6 justify-between select-none shrink-0 bg-white dark:bg-neutral-950">
        <div className="space-y-6">
          <Link to="/feed" className="font-cursive text-3xl font-bold tracking-wide text-gray-800 dark:text-neutral-50 block cursor-pointer">
            Instakilo
          </Link>

          <nav className="space-y-2">
            <Link
              to="/feed"
              onClick={() => setSearchOpen(false)}
              className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-900 ${
                location.pathname === '/feed' ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              <HomeIcon className="w-5 h-5" />
              <span>Home</span>
            </Link>

            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-900 ${
                searchOpen ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              <Search className="w-5 h-5" />
              <span>Search</span>
            </button>

            <Link
              to="/explore"
              onClick={() => setSearchOpen(false)}
              className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-900 ${
                location.pathname === '/explore' ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              <Flame className="w-5 h-5" />
              <span>Trending</span>
            </Link>

            <Link
              to="/messages"
              onClick={() => setSearchOpen(false)}
              className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-900 ${
                location.pathname === '/messages' ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              <span>Messages</span>
            </Link>

            <Link
              to="/notifications"
              onClick={() => setSearchOpen(false)}
              className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-900 ${
                location.pathname === '/notifications' ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              <div className="relative">
                <Heart className="w-5 h-5" />
                {hasUnreadNotifications && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-neutral-950 animate-pulse"></span>
                )}
              </div>
              <span>Notifications</span>
            </Link>

            <button
              onClick={() => setCreatePostOpen(true)}
              className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-900 text-gray-700 dark:text-gray-300`}
            >
              <SquarePlus className="w-5 h-5" />
              <span>Create</span>
            </button>

            <Link
              to="/me"
              onClick={() => setSearchOpen(false)}
              className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-900 ${
                location.pathname === '/me' ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              <div className="relative">
                <User className="w-5 h-5" />
                {isMeOnline && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full border border-white dark:border-neutral-950"></span>
                )}
              </div>
              <span>Profile</span>
            </Link>

            {/* Theme Switcher inside sidebar */}
            <div className="flex items-center gap-4 px-3 py-2 pt-4">
              <ThemeToggle />
              <span className="text-xs text-gray-500 dark:text-neutral-400 font-medium">Toggle Theme</span>
            </div>
          </nav>
        </div>

        {/* Logout */}
        <div className="space-y-2">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-4 px-3 py-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all cursor-pointer font-semibold"
          >
            <LogOut className="w-5 h-5" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden flex justify-between items-center px-4 py-3 border-b border-gray-200 dark:border-neutral-800 sticky top-0 bg-white dark:bg-neutral-950 z-40">
        <Link to="/feed" className="font-cursive text-2xl font-bold tracking-wide dark:text-white cursor-pointer">Instakilo</Link>
        <div className="flex gap-3 items-center">
          <Link to="/messages" className="text-gray-700 dark:text-gray-300">
            <MessageSquare className="w-5.5 h-5.5" />
          </Link>
          <ThemeToggle />
          <button onClick={onLogout} className="text-red-500 hover:text-red-600">
            <LogOut className="w-5.5 h-5.5" />
          </button>
        </div>
      </header>

      {/* Search Drawer Panel overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-40 bg-black/25 flex md:left-[240px] animate-fade-in" onClick={() => setSearchOpen(false)}>
          <div className="w-full max-w-sm h-full" onClick={(e) => e.stopPropagation()}>
            <UserSearch onUserSelect={handleUserSelect} onClose={() => setSearchOpen(false)} />
          </div>
        </div>
      )}

      {/* Nested Route render */}
      <main className="flex-1 flex flex-col justify-start overflow-y-auto bg-neutral-50 dark:bg-neutral-950">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden flex justify-around items-center border-t border-gray-200 dark:border-neutral-800 py-2.5 bg-white dark:bg-neutral-950 sticky bottom-0 z-40 text-gray-700 dark:text-gray-300">
        <Link to="/feed" onClick={() => setSearchOpen(false)} className={`cursor-pointer ${location.pathname === '/feed' ? 'text-gray-900 dark:text-white' : ''}`}>
          <HomeIcon className="w-6 h-6" />
        </Link>
        <button onClick={() => setSearchOpen(!searchOpen)} className={`cursor-pointer ${searchOpen ? 'text-gray-900 dark:text-white' : ''}`}>
          <Search className="w-6 h-6" />
        </button>
        <Link to="/explore" onClick={() => setSearchOpen(false)} className={`cursor-pointer ${location.pathname === '/explore' ? 'text-gray-900 dark:text-white' : ''}`}>
          <Flame className="w-6 h-6" />
        </Link>
        <button onClick={() => setCreatePostOpen(true)} className="cursor-pointer">
          <SquarePlus className="w-6 h-6" />
        </button>
        <Link to="/notifications" onClick={() => setSearchOpen(false)} className={`cursor-pointer relative ${location.pathname === '/notifications' ? 'text-gray-900 dark:text-white' : ''}`}>
          <Heart className="w-6 h-6" />
          {hasUnreadNotifications && (
            <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-neutral-950 animate-pulse"></span>
          )}
        </Link>
        <Link to="/me" onClick={() => setSearchOpen(false)} className={`cursor-pointer relative ${location.pathname === '/me' ? 'text-gray-900 dark:text-white' : ''}`}>
          <User className="w-6 h-6" />
          {isMeOnline && (
            <span className="absolute top-0 right-0 w-2 h-2 bg-green-500 rounded-full border border-white dark:border-neutral-950"></span>
          )}
        </Link>
      </nav>

      <CreatePost 
        isOpen={createPostOpen} 
        onClose={() => setCreatePostOpen(false)} 
        me={me} 
        showToast={showToast} 
        onPostCreated={() => setCreatePostOpen(false)} 
      />
    </div>
  );
}
