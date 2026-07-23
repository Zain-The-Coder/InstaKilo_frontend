import React, { useState } from 'react';
import { 
  Home as HomeIcon, Search, Compass, Film, MessageCircle, Heart, PlusSquare, 
  User, Menu, Bookmark, Settings, LogOut, MoreHorizontal, Send, Smile 
} from 'lucide-react';

export default function Home({ onLogout, showToast }) {
  const [likes, setLikes] = useState({ 1: 1245, 2: 892, 3: 421 });
  const [isLiked, setIsLiked] = useState({ 1: false, 2: false, 3: false });
  const [comments, setComments] = useState({
    1: [
      { username: 'john_doe', text: 'This looks clean! Dev backend works?' },
      { username: 'emma_watson', text: 'Stunning capture! 🌇' }
    ],
    2: [
      { username: 'alex_green', text: 'Is this react/vite setup?' }
    ],
    3: []
  });
  const [newComment, setNewComment] = useState({ 1: '', 2: '', 3: '' });

  const handleLike = (id) => {
    setIsLiked(prev => {
      const current = prev[id];
      setLikes(l => ({ ...l, [id]: current ? l[id] - 1 : l[id] + 1 }));
      return { ...prev, [id]: !current };
    });
  };

  const handleAddComment = (id, e) => {
    e.preventDefault();
    if (!newComment[id].trim()) return;

    setComments(prev => ({
      ...prev,
      [id]: [...prev[id], { username: 'instakilo_user', text: newComment[id] }]
    }));
    setNewComment(prev => ({ ...prev, [id]: '' }));
    showToast('Comment posted!', 'success');
  };

  const posts = [
    {
      id: 1,
      username: 'emma_watson',
      avatar: 'E',
      location: 'London, UK',
      gradient: 'from-pink-300 via-purple-300 to-indigo-400',
      caption: 'A cozy evening read by the fireplace. Best start to winter! 📚❄️',
      time: '2 HOURS AGO'
    },
    {
      id: 2,
      username: 'alex_green',
      avatar: 'A',
      location: 'Toronto, Canada',
      gradient: 'from-green-200 via-teal-300 to-blue-400',
      caption: 'Beautiful hike up the mountains today. Fresh air and clear skies! 🏔️✨',
      time: '5 HOURS AGO'
    },
    {
      id: 3,
      username: 'john_doe',
      avatar: 'J',
      location: 'New York, USA',
      gradient: 'from-amber-200 via-orange-300 to-red-400',
      caption: 'City lights and late night coffee sessions. Coding all night! ☕💻',
      time: '1 DAY AGO'
    }
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col md:flex-row w-full max-w-[1400px] mx-auto">
      {/* Sidebar Navigation (Visible on MD and up) */}
      <aside className="hidden md:flex flex-col w-[240px] border-r border-gray-200 h-screen sticky top-0 p-6 justify-between select-none">
        <div className="space-y-8">
          {/* Cursive Brand Logo */}
          <h1 className="font-cursive text-3xl font-bold tracking-wide text-gray-800 cursor-pointer">
            Instakilo
          </h1>

          {/* Nav Links */}
          <nav className="space-y-4">
            {[
              { icon: HomeIcon, label: 'Home', active: true },
              { icon: Search, label: 'Search' },
              { icon: Compass, label: 'Explore' },
              { icon: Film, label: 'Reels' },
              { icon: MessageCircle, label: 'Messages' },
              { icon: Heart, label: 'Notifications' },
              { icon: PlusSquare, label: 'Create' },
              { icon: User, label: 'Profile' }
            ].map((item) => (
              <button
                key={item.label}
                className={`w-full flex items-center gap-4 px-3 py-3 rounded-lg text-sm transition-all duration-200 cursor-pointer hover:bg-gray-50 ${
                  item.active ? 'font-bold text-gray-900' : 'text-gray-700'
                }`}
              >
                <item.icon className={`w-6 h-6 ${item.active ? 'stroke-[2.5]' : 'stroke-[2]'}`} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* More/Logout Menu */}
        <div className="space-y-2">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-4 px-3 py-3 rounded-lg text-sm text-red-600 hover:bg-red-50 hover:text-red-700 transition-all cursor-pointer font-semibold"
          >
            <LogOut className="w-6 h-6" />
            <span>Log out</span>
          </button>
          <button className="w-full flex items-center gap-4 px-3 py-3 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-all cursor-pointer">
            <Menu className="w-6 h-6" />
            <span>More</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header (Hidden on MD and up) */}
      <header className="md:hidden flex justify-between items-center px-4 py-3 border-b border-gray-200 sticky top-0 bg-white z-40">
        <span className="font-cursive text-2xl font-bold tracking-wide">Instakilo</span>
        <div className="flex gap-4 text-gray-700">
          <Heart className="w-6 h-6" />
          <MessageCircle className="w-6 h-6" />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col lg:flex-row justify-center py-6 px-4 gap-8 overflow-y-auto">
        <div className="max-w-[470px] w-full space-y-6">
          
          {/* Stories Bar */}
          <div className="flex gap-4 p-4 border border-gray-200 rounded-lg overflow-x-auto bg-white shrink-0 scrollbar-none select-none">
            {[
              { name: 'your_story', initial: 'Y', self: true },
              { name: 'emma_w', initial: 'E' },
              { name: 'alex_g', initial: 'A' },
              { name: 'john_d', initial: 'J' },
              { name: 'react_dev', initial: 'R' },
              { name: 'kilo_boy', initial: 'K' }
            ].map((story) => (
              <div key={story.name} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer">
                <div className={`w-14 h-14 rounded-full p-[2px] ${story.self ? 'bg-gray-200' : 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600'}`}>
                  <div className="w-full h-full rounded-full bg-white p-[2px]">
                    <div className="w-full h-full rounded-full bg-neutral-100 flex items-center justify-center font-bold text-gray-700 text-xs">
                      {story.initial}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-gray-500 truncate w-14 text-center">{story.name}</span>
              </div>
            ))}
          </div>

          {/* Posts Feed */}
          <div className="space-y-6">
            {posts.map((post) => (
              <article key={post.id} className="border border-gray-200 rounded-lg bg-white overflow-hidden">
                {/* Post Header */}
                <div className="flex items-center justify-between p-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-purple-600 p-[1.5px]">
                      <div className="w-full h-full rounded-full bg-white p-[1px]">
                        <div className="w-full h-full rounded-full bg-neutral-200 flex items-center justify-center font-bold text-gray-700 text-xs">
                          {post.avatar}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold hover:underline cursor-pointer">{post.username}</span>
                      <span className="text-[10px] text-gray-500">{post.location}</span>
                    </div>
                  </div>
                  <MoreHorizontal className="w-5 h-5 text-gray-500 cursor-pointer" />
                </div>

                {/* Post Image (Gradient Box for aesthetic placeholder) */}
                <div className={`w-full aspect-square bg-gradient-to-br ${post.gradient} flex items-center justify-center relative select-none`}>
                  <div className="absolute inset-0 bg-black/5"></div>
                  <span className="text-2xl font-bold text-white drop-shadow-md">
                    Instakilo Photo {post.id}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="p-3">
                  <div className="flex justify-between items-center mb-2.5">
                    <div className="flex gap-4 text-gray-800">
                      <button onClick={() => handleLike(post.id)} className="cursor-pointer">
                        <Heart className={`w-6 h-6 transition-colors ${isLiked[post.id] ? 'fill-red-500 text-red-500 scale-110' : 'hover:text-gray-500'}`} />
                      </button>
                      <MessageCircle className="w-6 h-6 cursor-pointer hover:text-gray-500" />
                      <Send className="w-6 h-6 cursor-pointer hover:text-gray-500" />
                    </div>
                    <Bookmark className="w-6 h-6 cursor-pointer hover:text-gray-500" />
                  </div>

                  {/* Likes count */}
                  <p className="text-xs font-bold">{likes[post.id].toLocaleString()} likes</p>

                  {/* Caption */}
                  <p className="text-xs mt-1.5 leading-relaxed">
                    <span className="font-semibold mr-1.5 hover:underline cursor-pointer">{post.username}</span>
                    {post.caption}
                  </p>

                  {/* Comment List */}
                  {comments[post.id].length > 0 && (
                    <div className="mt-2 space-y-1">
                      {comments[post.id].map((comm, idx) => (
                        <p key={idx} className="text-xs">
                          <span className="font-semibold mr-1.5 hover:underline cursor-pointer">{comm.username}</span>
                          {comm.text}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Time */}
                  <span className="text-[9px] text-gray-400 block mt-2 tracking-wider">{post.time}</span>
                </div>

                {/* Comment Input */}
                <form onSubmit={(e) => handleAddComment(post.id, e)} className="border-t border-gray-100 px-3 py-2.5 flex items-center gap-2">
                  <Smile className="w-5 h-5 text-gray-500 cursor-pointer" />
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    value={newComment[post.id]}
                    onChange={(e) => setNewComment({ ...newComment, [post.id]: e.target.value })}
                    className="flex-1 text-xs outline-none bg-transparent"
                  />
                  <button
                    type="submit"
                    disabled={!newComment[post.id].trim()}
                    className={`text-xs font-bold transition-all ${
                      newComment[post.id].trim() ? 'text-[#0095f6] hover:text-blue-700 cursor-pointer' : 'text-blue-200'
                    }`}
                  >
                    Post
                  </button>
                </form>
              </article>
            ))}
          </div>
        </div>

        {/* Suggestions Panel (Hidden on mobile and tablet) */}
        <div className="hidden lg:block w-[320px] shrink-0 pt-4 space-y-6 select-none">
          {/* User Profile Info */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-400 to-indigo-500 flex items-center justify-center font-bold text-white text-lg">
              IK
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-gray-900 truncate hover:underline cursor-pointer">instakilo_user</p>
              <p className="text-xs text-gray-500 truncate">Instakilo Developer</p>
            </div>
            <button 
              onClick={onLogout}
              className="text-xs font-semibold text-[#0095f6] hover:text-blue-700 cursor-pointer"
            >
              Switch
            </button>
          </div>

          {/* Suggestions Header */}
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-gray-500">Suggestions for you</span>
            <span className="font-bold text-gray-900 cursor-pointer hover:text-gray-500">See All</span>
          </div>

          {/* Suggestions List */}
          <div className="space-y-3">
            {[
              { name: 'tom_cruise', sub: 'Popular', letter: 'T' },
              { name: 'messi_official', sub: 'Followed by emma_w', letter: 'M' },
              { name: 'cristiano', sub: 'New to Instakilo', letter: 'C' },
              { name: 'google_deepmind', sub: 'Followed by you', letter: 'G' }
            ].map((suggest) => (
              <div key={suggest.name} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">
                  {suggest.letter}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900 truncate hover:underline cursor-pointer">{suggest.name}</p>
                  <p className="text-[10px] text-gray-500 truncate">{suggest.sub}</p>
                </div>
                <button className="text-xs font-bold text-[#0095f6] hover:text-blue-900 cursor-pointer">
                  Follow
                </button>
              </div>
            ))}
          </div>

          {/* Suggestions Footer */}
          <div className="text-[10px] text-gray-400 space-y-4">
            <p className="leading-snug">
              About • Help • Press • API • Jobs • Privacy • Terms • Locations • Language • Meta Verified
            </p>
            <p>© 2026 INSTAKILO FROM AG COMPUTERS</p>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation (Hidden on MD and up) */}
      <nav className="md:hidden flex justify-around items-center border-t border-gray-200 py-2.5 bg-white sticky bottom-0 z-40 text-gray-700">
        <HomeIcon className="w-6 h-6 stroke-[2.5]" />
        <Search className="w-6 h-6" />
        <PlusSquare className="w-6 h-6" />
        <Film className="w-6 h-6" />
        <button onClick={onLogout} className="text-red-500 flex items-center justify-center">
          <LogOut className="w-6 h-6" />
        </button>
      </nav>
    </div>
  );
}
