import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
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
  return `${Math.floor(hours / 24)}d`;
};

const StoryViewer = ({ isOpen, onClose, stories, initialUserIndex = 0, me }) => {
  const [currentUserIndex, setCurrentUserIndex] = useState(initialUserIndex);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const progressRefs = useRef([]);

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
    
    // Mark as viewed
    if (currentStory && me && !currentStory.views?.includes(me._id)) {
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
      setCurrentStoryIndex(prevGroup.stories.length - 1);
    }
  };

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width / 2) {
      handlePrev();
    } else {
      handleNext();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center animate-fade-in">
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 z-50 p-2 text-white/80 hover:text-white transition-colors"
      >
        <X className="w-8 h-8" />
      </button>

      {/* Story Container */}
      <div 
        className="relative w-full max-w-lg h-full md:h-[90vh] md:rounded-lg overflow-hidden bg-zinc-900"
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        onClick={handleClick}
      >
        {/* Progress Bars */}
        <div className="absolute top-0 left-0 right-0 p-3 flex gap-1 z-20">
          {currentGroup.stories.map((story, idx) => (
            <div key={story._id} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-white rounded-full ${
                  idx < currentStoryIndex ? 'w-full' : 
                  idx === currentStoryIndex && !isPaused ? 'w-full animate-[story-progress_5s_linear]' : 
                  idx === currentStoryIndex && isPaused ? 'w-full [animation-play-state:paused]' : 'w-0'
                }`}
              />
            </div>
          ))}
        </div>

        {/* User Info Header */}
        <div className="absolute top-4 left-0 right-0 p-4 flex items-center gap-3 z-20">
          <div className="w-8 h-8 rounded-full overflow-hidden border border-white/20">
            <img 
              src={currentGroup.user.profilePicture || '/default-avatar.png'} 
              alt={currentGroup.user.username}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center gap-2 drop-shadow-md">
            <span className="font-semibold text-white text-sm">
              {currentGroup.user.username}
            </span>
            <span className="text-white/80 text-sm">
              {timeAgo(currentStory.createdAt)}
            </span>
          </div>
        </div>

        {/* Story Media */}
        <div className="w-full h-full flex items-center justify-center bg-black">
          <img 
            src={currentStory.media} 
            alt="Story content" 
            className="w-full h-full object-contain pointer-events-none"
          />
        </div>
      </div>

      <style jsx global>{`
        @keyframes story-progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default StoryViewer;
