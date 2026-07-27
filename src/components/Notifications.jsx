import React, { useState, useEffect } from 'react';
import { Heart, Image, Tv, UserPlus, UserCheck, ShieldAlert, Loader2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

const timeAgo = (dateStr) => {
  if (!dateStr) return 'Recently';
  const date = new Date(dateStr);
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
};

export default function Notifications({ me, showToast }) {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'blocked'

  useEffect(() => {
    fetchNotificationsData();
  }, [me]);

  const fetchNotificationsData = async () => {
    setIsLoading(true);
    try {
      const [notifRes, blockedRes] = await Promise.allSettled([
        api.getNotifications(),
        api.getBlockedUsers(),
      ]);

      const items = [];

      // 1. Process real notifications from backend
      if (notifRes.status === 'fulfilled') {
        const notifData = notifRes.value.data || notifRes.value.notifications || notifRes.value || [];
        notifData.forEach((n) => {
          if (n.sender) {
            let contentText = 'interacted with your profile.';
            let linkPath = `/${n.sender.username}`;

            if (n.type === 'like') {
              contentText = 'liked your post.';
            } else if (n.type === 'comment') {
              contentText = 'commented on your post.';
            } else if (n.type === 'follow') {
              contentText = 'started following you.';
            } else if (n.type === 'post') {
              contentText = 'shared a new post.';
            } else if (n.type === 'story') {
              contentText = 'added a new story.';
            } else if (n.type === 'message') {
              contentText = 'sent you a message.';
              linkPath = '/messages';
            }

            items.push({
              id: n._id,
              type: n.type,
              user: n.sender,
              content: contentText,
              media: n.post?.image || null,
              createdAt: n.createdAt,
              link: linkPath,
              isRead: n.isRead,
            });
          }
        });
      }

      // 2. Blocked users
      if (blockedRes.status === 'fulfilled') {
        const blockedData = blockedRes.value.data || blockedRes.value || [];
        setBlockedUsers(blockedData);
      }

      // Sort items by createdAt descending
      items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setNotifications(items);

      // Mark all as read when loaded on screen
      try {
        await api.markNotificationsAsRead();
      } catch (err) {
        console.error('Failed to mark notifications as read:', err);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load notifications', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnblock = async (username) => {
    try {
      await api.unblockUser(username);
      setBlockedUsers(prev => prev.filter(u => u.username !== username));
      showToast(`Unblocked ${username}`, 'success');
    } catch (err) {
      showToast('Failed to unblock user', 'error');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto pt-2 px-3 md:px-6 pb-20 md:pb-6 select-none animate-fade-in-up">
      {/* Header Tabs */}
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-neutral-800 pb-3 mb-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-neutral-50 flex items-center gap-2">
          <Heart className="w-5 h-5 fill-red-500 text-red-500" />
          Notifications & Activity
        </h2>
        <div className="flex gap-2 bg-gray-100 dark:bg-neutral-900 p-1 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
              activeTab === 'all'
                ? 'bg-white dark:bg-neutral-800 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-neutral-400'
            }`}
          >
            Activity
          </button>
          <button
            onClick={() => setActiveTab('blocked')}
            className={`px-3 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
              activeTab === 'blocked'
                ? 'bg-white dark:bg-neutral-800 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-neutral-400'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Blocked ({blockedUsers.length})
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-white dark:bg-neutral-900 rounded-xl border border-gray-100 dark:border-neutral-800 animate-shimmer">
              <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-neutral-800" />
              <div className="flex-1 space-y-2">
                <div className="w-3/4 h-3 bg-gray-200 dark:bg-neutral-800 rounded" />
                <div className="w-1/4 h-2 bg-gray-200 dark:bg-neutral-800 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : activeTab === 'all' ? (
        notifications.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-neutral-900 rounded-2xl border border-gray-100 dark:border-neutral-800 p-8 space-y-3">
            <Heart className="w-12 h-12 stroke-[1.2] text-gray-400 mx-auto" />
            <p className="text-sm font-semibold text-gray-700 dark:text-neutral-300">Activity on your posts</p>
            <p className="text-xs text-gray-500 dark:text-neutral-400 max-w-sm mx-auto">
              When people you follow post photos or videos, their activity will show up here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(item.link)}
                className="flex items-center justify-between p-3 bg-white dark:bg-neutral-900 hover:bg-gray-50 dark:hover:bg-neutral-800/80 rounded-xl border border-gray-100 dark:border-neutral-800/60 cursor-pointer transition-all shadow-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* User Avatar */}
                  <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[1.5px] shrink-0">
                    <div className="w-full h-full rounded-full bg-white dark:bg-neutral-900 p-[1px]">
                      {item.user.profilePicture ? (
                        <img src={item.user.profilePicture} alt={item.user.username} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <div className="w-full h-full rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-gray-700 dark:text-gray-300 text-xs">
                          {item.user.username?.[0]?.toUpperCase() || 'U'}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Text */}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-900 dark:text-neutral-100 leading-snug">
                      <span className="font-bold mr-1.5 hover:underline">{item.user.username}</span>
                      {item.content}
                    </p>
                    <span className="text-[10px] text-gray-400 dark:text-neutral-500 block mt-0.5">
                      {timeAgo(item.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Media Thumbnail or Type Icon */}
                {item.media ? (
                  <img src={item.media} alt="" className="w-10 h-10 rounded-md object-cover border border-gray-200 dark:border-neutral-800 shrink-0 ml-3" />
                ) : (
                  <ArrowRight className="w-4 h-4 text-gray-400 shrink-0 ml-3" />
                )}
              </div>
            ))}
          </div>
        )
      ) : (
        /* Blocked Users Tab */
        blockedUsers.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-neutral-900 rounded-2xl border border-gray-100 dark:border-neutral-800 p-8 space-y-3">
            <ShieldAlert className="w-12 h-12 stroke-[1.2] text-gray-400 mx-auto" />
            <p className="text-sm font-semibold text-gray-700 dark:text-neutral-300">No Blocked Accounts</p>
            <p className="text-xs text-gray-500 dark:text-neutral-400 max-w-sm mx-auto">
              Accounts you block will appear here. You can block any user from their profile page.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {blockedUsers.map((user) => (
              <div
                key={user._id}
                className="flex items-center justify-between p-3 bg-white dark:bg-neutral-900 rounded-xl border border-gray-100 dark:border-neutral-800 shadow-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-gray-700 dark:text-gray-300 text-xs shrink-0 overflow-hidden">
                    {user.profilePicture ? (
                      <img src={user.profilePicture} alt={user.username} className="w-full h-full object-cover" />
                    ) : (
                      user.username?.[0]?.toUpperCase() || 'U'
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900 dark:text-neutral-50 truncate">{user.username}</p>
                    <p className="text-[10px] text-gray-500 dark:text-neutral-400 truncate">{user.fullName}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleUnblock(user.username)}
                  className="px-3 py-1 bg-gray-100 hover:bg-gray-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs font-semibold text-gray-800 dark:text-neutral-200 rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
