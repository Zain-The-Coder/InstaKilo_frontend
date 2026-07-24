import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft } from 'lucide-react';
import { api } from '../utils/api';

export default function UserEdit({ user = {}, onSaveSuccess, showToast }) {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(user.fullName || '');
  const [bio, setBio] = useState(user.bio || '');
  const [profilePic, setProfilePic] = useState(user.profilePic || user.profilePicture || '');
  const [website, setWebsite] = useState(user.website || '');
  const [gender, setGender] = useState(user.gender || 'prefer-not-to-say');
  const [isPrivate, setIsPrivate] = useState(user.isPrivate || false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = { 
        fullName, 
        bio, 
        website, 
        gender, 
        isPrivate, 
        profilePicture: profilePic 
      };
      const response = await api.updateMe(payload);
      
      showToast('Profile updated successfully!', 'success');
      const updatedUser = response.data || response.user || response;
      if (onSaveSuccess) {
        onSaveSuccess(updatedUser);
      }
      navigate('/me');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[450px] mx-auto bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-6 shadow-md select-none animate-fade-in-up mt-2 md:mt-4">
      {/* Back button */}
      <button 
        onClick={() => navigate('/me')}
        className="flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-neutral-200 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Profile
      </button>

      <h2 className="text-lg font-bold text-gray-900 dark:text-neutral-50 mb-6">Edit Profile</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Profile Pic input */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-pic" className="text-xs font-semibold text-gray-500 dark:text-neutral-400">
            Profile Picture URL
          </label>
          <div className="flex items-center gap-3">
            {profilePic && (
              <img 
                src={profilePic} 
                alt="Preview" 
                className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-neutral-700 shrink-0" 
              />
            )}
            <input
              type="text"
              id="edit-pic"
              value={profilePic}
              onChange={(e) => setProfilePic(e.target.value)}
              className="w-full border border-gray-300 dark:border-neutral-700 rounded-md bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs text-gray-950 dark:text-neutral-50 outline-none focus:border-gray-400"
              placeholder="https://example.com/avatar.jpg"
            />
          </div>
        </div>

        {/* Name input */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-name" className="text-xs font-semibold text-gray-500 dark:text-neutral-400">
            Full Name
          </label>
          <input
            type="text"
            id="edit-name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border border-gray-300 dark:border-neutral-700 rounded-md bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs text-gray-950 dark:text-neutral-50 outline-none focus:border-gray-400"
            required
          />
        </div>

        {/* Bio input */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-bio" className="text-xs font-semibold text-gray-500 dark:text-neutral-400">
            Bio
          </label>
          <textarea
            id="edit-bio"
            rows="3"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full border border-gray-300 dark:border-neutral-700 rounded-md bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs text-gray-950 dark:text-neutral-50 outline-none focus:border-gray-400 resize-none"
            placeholder="Tell us about yourself..."
          />
        </div>

        {/* Website input */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-website" className="text-xs font-semibold text-gray-500 dark:text-neutral-400">
            Website
          </label>
          <input
            type="url"
            id="edit-website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="w-full border border-gray-300 dark:border-neutral-700 rounded-md bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs text-gray-950 dark:text-neutral-50 outline-none focus:border-gray-400"
            placeholder="https://yourwebsite.com"
          />
        </div>

        {/* Gender select */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-gender" className="text-xs font-semibold text-gray-500 dark:text-neutral-400">
            Gender
          </label>
          <select
            id="edit-gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="w-full border border-gray-300 dark:border-neutral-700 rounded-md bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs text-gray-950 dark:text-neutral-50 outline-none focus:border-gray-400"
          >
            <option value="prefer-not-to-say">Prefer not to say</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Private Account Toggle */}
        <div className="flex items-center justify-between py-2">
          <label htmlFor="edit-private" className="text-xs font-semibold text-gray-900 dark:text-neutral-50 cursor-pointer">
            Private Account
          </label>
          <input
            type="checkbox"
            id="edit-private"
            checked={isPrivate}
            onChange={(e) => setIsPrivate(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-[#0095f6] focus:ring-[#0095f6] dark:border-neutral-700 dark:bg-neutral-800"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-2 bg-[#0095f6] hover:bg-[#1877f2] transition-colors rounded-lg font-semibold text-xs text-white flex justify-center items-center cursor-pointer mt-2"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
