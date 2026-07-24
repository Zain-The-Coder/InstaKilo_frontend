import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../utils/api';

const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);
  
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
};

export default function StoryViewer({ isOpen, onClose, stories = [], initialUserIndex = 0, me }) {
  const [currentUserIndex, setCurrentUserIndex] = useState(initialUserIndex);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentUserIndex(initialUserIndex);
      setCurrentStoryIndex(0);
      setIsPaused(false);
    }
  }, [isOpen, initialUserIndex]);

  useEffect(() => {
    if (!isOpen || !stories || stories.length === 0) return;

    const currentGroup = stories[currentUserIndex];
    if (!currentGroup || !currentGroup.stories || currentGroup.stories.length === 0) {
      onClose();
      return;
    }

    const currentStory = currentGroup.stories[currentStoryIndex];
    
    // Mark as viewed in backend
    if (currentStory && me && !currentStory.hasSeen) {
      api.viewStory(currentStory._id).catch(console.error);
    }

    let timer;
    if (!isPaused) {
      timer = setTimeout(() => {
        handleNext();
      }, 5000);
    }

    return () => clearTimeout(timer);
  }, [currentUserIndex, currentStoryIndex, isPaused, isOpen, stories]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentUserIndex, currentStoryIndex]);

  if (!isOpen || !stories || stories.length === 0) return null;

  const currentGroup = stories[currentUserIndex];
  if (!currentGroup || !currentGroup.stories) return null;
  const user = currentGroup.user || currentGroup.author || {};
  const currentStory = currentGroup.stories[currentStoryIndex];
  if (!currentStory) return null;

  const handleNext = () => {
    if (currentStoryIndex < currentGroup.stories.length - 1) {
      setCurrentStoryIndex(prev => prev + 1);
    } else if (currentUserIndex < stories.length - 1) {
      setCurrentUserIndex(prev => prev + 1);
      setCurrentStoryIndex(0);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(prev => prev - 1);
    } else if (currentUserIndex > 0) {
      setCurrentUserIndex(prev => prev - 1);
      const prevGroup = stories[currentUserIndex - 1];
      setCurrentStoryIndex((prevGroup.stories?.length || 1) - 1);
    }
  };

  const handleContainerClick = (e) => {
    // Avoid triggering navigation when clicking header/close button
    if (e.target.closest('.story-header')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width / 3) {
      handlePrev();
    } else {
      handleNext();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center animate-fade-in select-none">
      {/* Close button */}
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 z-50 p-2 text-white/80 hover:text-white transition-colors cursor-pointer"
      >
        <X className="w-7 h-7" />
      </button>

      {/* Prev button for desktop */}
      {currentUserIndex > 0 || currentStoryIndex > 0 ? (
        <button
          onClick={handlePrev}
          className="hidden md:flex absolute left-4 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      ) : null}

      {/* Next button for desktop */}
      <button
        onClick={handleNext}
        className="hidden md:flex absolute right-4 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Main Story Container */}
      <div 
        className="relative w-full max-w-sm md:max-w-md h-full md:h-[90vh] md:rounded-2xl overflow-hidden bg-black flex flex-col justify-between shadow-2xl"
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        onClick={handleContainerClick}
      >
        {/* Story Header (Progress + User Info) */}
        <div className="story-header absolute top-0 left-0 right-0 p-3 z-30 bg-gradient-to-b from-black/70 to-transparent space-y-2">
          {/* Progress Bars */}
          <div className="flex gap-1">
            {currentGroup.stories.map((story, idx) => (
              <div key={story._id || idx} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-white rounded-full transition-all duration-100 ${
                    idx < currentStoryIndex ? 'w-full' : 
                    idx === currentStoryIndex && !isPaused ? 'w-full animate-story-progress' : 
                    idx === currentStoryIndex && isPaused ? 'w-full [animation-play-state:paused]' : 'w-0'
                  }`}
                />
              </div>
            ))}
          </div>

          {/* User Info */}
          <div className="flex items-center gap-3 pt-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-purple-600 p-[1.5px] shrink-0">
              <div className="w-full h-full rounded-full bg-black p-[1px]">
                {user.profilePicture ? (
                  <img src={user.profilePicture} alt={user.username} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <div className="w-full h-full rounded-full bg-neutral-800 flex items-center justify-center font-bold text-white text-xs">
                    {user.username?.[0]?.toUpperCase() || 'U'}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 drop-shadow-md">
              <span className="font-semibold text-white text-xs tracking-wide">
                {user.username}
              </span>
              <span className="text-white/70 text-[11px]">
                {timeAgo(currentStory.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Story Media Display */}
        <div className="w-full h-full flex items-center justify-center bg-neutral-950">
          {currentStory.media ? (
            <img 
              src={currentStory.media} 
              alt="Story content" 
              className="w-full h-full object-contain pointer-events-none"
            />
          ) : (
            <div className="text-gray-400 text-xs">No media</div>
          )}
        </div>
      </div>
    </div>
  );
}
