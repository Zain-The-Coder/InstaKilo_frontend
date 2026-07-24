import React, { useState, useRef, useEffect } from 'react';
import { Image, X, ArrowLeft, Loader2 } from 'lucide-react';
import { api } from '../utils/api';

const CreatePost = ({ isOpen, onClose, me, showToast, onPostCreated }) => {
  const [step, setStep] = useState(1);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setFile(null);
      setPreview(null);
      setCaption('');
      setIsUploading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setStep(2);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const selectedFile = e.dataTransfer.files?.[0];
    if (selectedFile && selectedFile.type.startsWith('image/')) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setStep(2);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleShare = async () => {
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('caption', caption);
      const res = await api.createPost(formData);
      if (res.success || res.data) {
        showToast('Post created successfully!');
        if (onPostCreated) onPostCreated();
        onClose();
      } else {
        showToast(res.message || 'Failed to create post', 'error');
      }
    } catch (error) {
      showToast('An error occurred', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fade-in" onClick={onClose}>
      <button className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-50">
        <X className="w-8 h-8" />
      </button>

      <div 
        className="bg-white dark:bg-neutral-900 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-neutral-800">
          <div className="w-16">
            {step === 2 && (
              <button onClick={() => setStep(1)} className="p-1 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-full transition-colors">
                <ArrowLeft className="w-6 h-6 text-gray-900 dark:text-neutral-50" />
              </button>
            )}
          </div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-neutral-50">
            Create new post
          </h2>
          <div className="w-16 flex justify-end">
            {step === 2 && (
              <button 
                onClick={handleShare}
                disabled={isUploading}
                className="text-[#0095f6] hover:text-[#1877f2] font-semibold text-sm transition-colors disabled:opacity-50"
              >
                {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Share'}
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto flex flex-col md:flex-row min-h-[400px]">
          {step === 1 ? (
            <div 
              className={`flex-1 flex flex-col items-center justify-center p-12 transition-colors ${
                isDragging ? 'bg-gray-50 dark:bg-neutral-800' : ''
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <Image className={`w-24 h-24 mb-4 text-gray-900 dark:text-neutral-50 ${isDragging ? 'scale-110' : ''} transition-transform duration-300`} strokeWidth={1} />
              <p className="text-xl font-light text-gray-900 dark:text-neutral-50 mb-6">
                Drag photos here
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-[#0095f6] hover:bg-[#1877f2] text-white px-4 py-1.5 rounded-lg font-semibold text-sm transition-colors"
              >
                Select from computer
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileSelect} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
          ) : (
            <div className="flex flex-col md:flex-row w-full h-full">
              {/* Image Preview */}
              <div className="w-full md:w-[60%] bg-black flex items-center justify-center min-h-[300px] md:min-h-0">
                <img src={preview} alt="Preview" className="w-full h-full object-contain" />
              </div>
              
              {/* Caption Area */}
              <div className="w-full md:w-[40%] flex flex-col border-l border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
                <div className="flex items-center gap-3 p-4">
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 dark:bg-neutral-800">
                    <img 
                      src={me?.profilePicture || '/default-avatar.png'} 
                      alt={me?.username || 'User'} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="font-semibold text-sm text-gray-900 dark:text-neutral-50">
                    {me?.username || 'username'}
                  </span>
                </div>
                <div className="flex-1 px-4 relative">
                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value.slice(0, 2200))}
                    placeholder="Write a caption..."
                    className="w-full h-full min-h-[150px] md:min-h-0 resize-none outline-none bg-transparent text-gray-900 dark:text-neutral-50 placeholder-gray-500 dark:placeholder-neutral-400"
                  />
                  <div className="absolute bottom-3 right-4 text-xs text-gray-400">
                    {caption.length}/2,200
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreatePost;
