import React from 'react';
import { X } from 'lucide-react';

export default function FollowListModal({ isOpen, onClose, title, users = [], onUserClick }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl max-w-sm w-full shadow-2xl flex flex-col max-h-[400px]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-neutral-800">
          <h3 className="text-sm font-bold text-gray-900 dark:text-neutral-50">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {users.length === 0 ? (
            <p className="text-xs text-gray-500 dark:text-neutral-400 text-center py-4">No users found.</p>
          ) : (
            users.map((user) => (
              <div 
                key={user.id || user.username} 
                onClick={() => {
                  onUserClick(user.username);
                  onClose();
                }}
                className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-800/50 p-1.5 rounded-lg transition-colors"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center font-bold text-white text-xs shrink-0">
                  {user.fullName ? user.fullName[0].toUpperCase() : 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900 dark:text-neutral-100 truncate">{user.username}</p>
                  <p className="text-[10px] text-gray-500 dark:text-neutral-400 truncate">{user.fullName}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
