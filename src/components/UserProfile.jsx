import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, Grid, Bookmark, Users, Heart, MessageCircle } from 'lucide-react';
import { api } from '../utils/api';
import FollowListModal from './FollowListModal';
import PostDetailModal from './PostDetailModal';

export default function UserProfile({ loggedInUser, showToast }) {
  const { username } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [modalType, setModalType] = useState(null); // 'followers' | 'following' | null
  const [modalUsers, setModalUsers] = useState([]);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [isFollowTransitioning, setIsFollowTransitioning] = useState(false);
  const [userPosts, setUserPosts] = useState([]);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [activeTab, setActiveTab] = useState('posts'); // 'posts' | 'saved'

  const activeUsername = username || 'me';
  const isMe = loggedInUser && (loggedInUser.username === activeUsername || activeUsername === 'me');

  const fetchUserPosts = async (identifier) => {
    try {
      const postsData = await api.getUserPosts(identifier);
      setUserPosts(postsData.data || postsData.posts || postsData || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const targetUsername = activeUsername === 'me' ? 'me' : activeUsername;
      const data = await api.getProfile(targetUsername);
      const profileData = data.data || data.user || data;
      setProfile(profileData);
      await fetchUserPosts(profileData.username || profileData._id);
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to load profile.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [activeUsername]);

  const handleFollowToggle = async () => {
    if (!profile || isFollowTransitioning) return;
    setIsFollowTransitioning(true);
    try {
      if (profile.isFollowing) {
        await api.unfollow(profile.username);
        setProfile(prev => ({
          ...prev,
          isFollowing: false,
          followersCount: Math.max(0, (prev.followersCount || 0) - 1)
        }));
        showToast(`Unfollowed ${profile.username}`, 'success');
      } else {
        await api.follow(profile.username);
        setProfile(prev => ({
          ...prev,
          isFollowing: true,
          followersCount: (prev.followersCount || 0) + 1
        }));
        showToast(`Followed ${profile.username}`, 'success');
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Action failed.', 'error');
    } finally {
      setIsFollowTransitioning(false);
    }
  };

  const handleOpenFollowers = async () => {
    if (!profile) return;
    setModalType('followers');
    setIsModalLoading(true);
    try {
      const data = await api.getFollowers(profile.username);
      setModalUsers(data.data || data.followers || data || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load followers.', 'error');
    } finally {
      setIsModalLoading(false);
    }
  };

  const handleOpenFollowing = async () => {
    if (!profile) return;
    setModalType('following');
    setIsModalLoading(true);
    try {
      const data = await api.getFollowing(profile.username);
      setModalUsers(data.data || data.following || data || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load following list.', 'error');
    } finally {
      setIsModalLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-20">
        <p className="text-sm text-gray-500 dark:text-neutral-400">User not found.</p>
      </div>
    );
  }

  const profilePicUrl = profile.profilePicture || profile.profilePic;

  return (
    <div className="w-full max-w-[800px] mx-auto select-none animate-fade-in-up">
      {/* Top Profile Summary */}
      <div className="flex items-center gap-6 md:gap-12 pb-8 border-b border-gray-200 dark:border-neutral-800 px-4">
        {/* Avatar */}
        <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-gradient-to-tr from-pink-500 via-red-500 to-yellow-500 p-[3px] shrink-0">
          <div className="w-full h-full rounded-full bg-white dark:bg-neutral-900 p-[3px]">
            {profilePicUrl ? (
              <img 
                src={profilePicUrl} 
                alt={profile.username}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center font-bold text-white text-3xl">
                {profile.fullName ? profile.fullName[0].toUpperCase() : 'U'}
              </div>
            )}
          </div>
        </div>

        {/* Stats & Actions */}
        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-neutral-50">{profile.username}</h2>
            {isMe ? (
              <button 
                onClick={() => navigate('/accounts/edit')}
                className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 transition-colors text-xs font-semibold rounded-lg text-gray-800 dark:text-neutral-200 cursor-pointer"
              >
                Edit Profile
              </button>
            ) : (
              <button 
                onClick={handleFollowToggle}
                disabled={isFollowTransitioning}
                className={`px-6 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  profile.isFollowing
                    ? 'bg-gray-200 hover:bg-gray-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-gray-800 dark:text-neutral-200'
                    : 'bg-[#0095f6] hover:bg-[#1877f2] text-white'
                }`}
              >
                {isFollowTransitioning ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : profile.isFollowing ? (
                  'Unfollow'
                ) : (
                  'Follow'
                )}
              </button>
            )}
          </div>

          {/* Counts */}
          <div className="flex gap-6 text-sm text-gray-800 dark:text-neutral-200">
            <div>
              <span className="font-semibold text-gray-950 dark:text-neutral-50">{userPosts.length}</span> posts
            </div>
            <button onClick={handleOpenFollowers} className="hover:underline cursor-pointer">
              <span className="font-semibold text-gray-950 dark:text-neutral-50">{profile.followersCount || 0}</span> followers
            </button>
            <button onClick={handleOpenFollowing} className="hover:underline cursor-pointer">
              <span className="font-semibold text-gray-950 dark:text-neutral-50">{profile.followingCount || 0}</span> following
            </button>
          </div>

          {/* Name & Bio */}
          <div>
            <p className="text-xs font-bold text-gray-900 dark:text-neutral-50">{profile.fullName}</p>
            <p className="text-xs text-gray-600 dark:text-neutral-400 whitespace-pre-line mt-1">{profile.bio || 'No bio yet.'}</p>
          </div>
        </div>
      </div>

      {/* Profile Feed Tab links */}
      <div className="flex justify-center border-t border-transparent gap-10 text-xs tracking-wider font-semibold text-gray-500 dark:text-neutral-400 py-3">
        <button 
          onClick={() => setActiveTab('posts')}
          className={`flex items-center gap-1.5 pt-3 -mt-3.5 border-t ${activeTab === 'posts' ? 'text-gray-900 dark:text-neutral-50 border-gray-900 dark:border-neutral-50' : 'border-transparent hover:text-gray-900 dark:hover:text-neutral-200'}`}
        >
          <Grid className="w-4 h-4" />
          POSTS
        </button>
        <button 
          onClick={() => setActiveTab('saved')}
          className={`flex items-center gap-1.5 pt-3 -mt-3.5 border-t ${activeTab === 'saved' ? 'text-gray-900 dark:text-neutral-50 border-gray-900 dark:border-neutral-50' : 'border-transparent hover:text-gray-900 dark:hover:text-neutral-200'}`}
        >
          <Bookmark className="w-4 h-4" />
          SAVED
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-1 md:p-0 mt-2">
        {activeTab === 'posts' ? (
          <div className="grid grid-cols-3 gap-1 md:gap-2">
            {userPosts.length > 0 ? (
              userPosts.map((post, i) => (
                <div 
                  key={post._id || post.id || i} 
                  className="aspect-square bg-neutral-100 dark:bg-neutral-800 relative group cursor-pointer overflow-hidden rounded"
                  onClick={() => setSelectedPostId(post._id || post.id)}
                >
                  <img src={post.image} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6">
                    <div className="flex items-center gap-1.5 text-white font-bold">
                      <Heart className="w-5 h-5 fill-white" />
                      <span>{post.likes?.length || 0}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-white font-bold">
                      <MessageCircle className="w-5 h-5 fill-white" />
                      <span>{post.comments?.length || 0}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 flex flex-col items-center justify-center py-20 text-gray-400 dark:text-neutral-600">
                <Users className="w-12 h-12 stroke-[1.5] mb-2" />
                <p className="text-xs font-semibold">No Posts Yet</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 dark:text-neutral-600">
            <Bookmark className="w-12 h-12 stroke-[1.5] mb-2" />
            <p className="text-xs font-semibold">Only you can see what you've saved</p>
          </div>
        )}
      </div>

      {/* Followers/Following Modal */}
      <FollowListModal
        isOpen={modalType !== null}
        onClose={() => setModalType(null)}
        title={modalType === 'followers' ? 'Followers' : 'Following'}
        users={modalUsers}
        onUserClick={(uname) => {
          navigate(`/${uname}`);
        }}
      />

      {/* Post Detail Modal */}
      <PostDetailModal 
        isOpen={!!selectedPostId} 
        onClose={() => setSelectedPostId(null)} 
        postId={selectedPostId} 
        me={loggedInUser} 
        showToast={showToast} 
        onPostUpdated={() => { fetchProfile(); fetchUserPosts(profile.username || profile._id); }} 
      />
    </div>
  );
}
