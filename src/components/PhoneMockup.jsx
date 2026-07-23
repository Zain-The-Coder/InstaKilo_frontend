import React, { useState, useEffect } from 'react';

export default function PhoneMockup() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative mx-auto hidden md:block w-[380px] h-[780px] bg-black rounded-[50px] p-3 shadow-2xl border-[4px] border-neutral-800 ring-4 ring-neutral-900 overflow-hidden select-none">
      {/* Speaker and Camera Notch */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-full z-30 flex items-center justify-center">
        <div className="w-12 h-1 bg-neutral-800 rounded-full mr-2"></div>
        <div className="w-3.5 h-3.5 bg-neutral-900 rounded-full border-[2px] border-neutral-800"></div>
      </div>

      {/* Screen Wrapper */}
      <div className="relative w-full h-full bg-white rounded-[40px] overflow-hidden border border-neutral-950 flex flex-col">
        {/* Carousel Slider */}
        <div className="relative w-full h-full">
          {/* Slide 1: Feed Screen */}
          <div
            className={`absolute inset-0 flex flex-col bg-white transition-opacity duration-1000 z-10 ${
              currentSlide === 0 ? 'opacity-100 visible' : 'opacity-0 invisible'
            }`}
          >
            {/* App Header */}
            <div className="pt-8 pb-2 px-4 border-b border-gray-100 flex justify-between items-center bg-white">
              <span className="font-cursive text-2xl font-bold tracking-wide">Instakilo</span>
              <div className="flex gap-4 text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
            </div>

            {/* Stories Row */}
            <div className="flex gap-3 px-4 py-3 overflow-x-hidden border-b border-gray-50 shrink-0">
              {['you', 'alex', 'emma', 'john'].map((user, i) => (
                <div key={user} className="flex flex-col items-center">
                  <div className={`w-14 h-14 rounded-full p-[2px] ${i === 0 ? 'bg-gray-200' : 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600'}`}>
                    <div className="w-full h-full rounded-full bg-white p-[2px]">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-neutral-200 to-neutral-400 flex items-center justify-center text-xs font-semibold text-white uppercase">
                        {user[0]}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] text-gray-500 mt-1">{user}</span>
                </div>
              ))}
            </div>

            {/* Feed Post */}
            <div className="flex-1 overflow-y-auto pb-12">
              <div className="flex items-center justify-between p-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 p-[1.5px]">
                    <div className="w-full h-full rounded-full bg-white p-[1px]">
                      <div className="w-full h-full rounded-full bg-neutral-300 flex items-center justify-center text-[10px] font-bold text-white">
                        E
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold">emma_watson</span>
                    <span className="text-[9px] text-gray-400">London, UK</span>
                  </div>
                </div>
                <span className="text-gray-500 font-bold text-sm">•••</span>
              </div>

              {/* Image box (Gradient representing a photo) */}
              <div className="w-full aspect-square bg-gradient-to-tr from-pink-100 via-indigo-200 to-blue-200 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/30 via-transparent to-black/10"></div>
                <div className="text-center p-4">
                  <p className="text-sm font-semibold text-indigo-900/70">Beautiful Sunset in London 🌆</p>
                  <p className="text-[10px] text-indigo-900/50 mt-1">#instakilo #vibes</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-3">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex gap-3 text-gray-800">
                    <svg className="w-5 h-5 text-red-500 fill-current" viewBox="0 0 24 24">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 10.742l4.684-2.342m0 0l-4.684-2.342m4.684 2.342V18" />
                    </svg>
                  </div>
                  <svg className="w-5 h-5 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                </div>
                <p className="text-xs font-semibold">1,245 likes</p>
                <p className="text-xs mt-1">
                  <span className="font-semibold">emma_watson</span> A cozy evening read by the fireplace. Best start to winter!
                </p>
              </div>
            </div>
          </div>

          {/* Slide 2: Messages/Direct Screen */}
          <div
            className={`absolute inset-0 flex flex-col bg-white transition-opacity duration-1000 z-10 ${
              currentSlide === 1 ? 'opacity-100 visible' : 'opacity-0 invisible'
            }`}
          >
            {/* Message Header */}
            <div className="pt-8 pb-3 px-4 border-b border-gray-100 flex items-center gap-4 bg-white">
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span className="font-semibold text-lg flex-1">Messages</span>
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
            </div>

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4">
              {[
                { name: 'john_doe', msg: 'Did you see the new Instakilo app? 🔥', active: 'Active now', letter: 'J' },
                { name: 'emma_watson', msg: 'Thank you so much!', active: 'Active 2h ago', letter: 'E' },
                { name: 'alex_green', msg: 'Shared a photo', active: 'Active 5h ago', letter: 'A' },
                { name: 'react_dev', msg: 'Wait, let me deploy the backend code.', active: 'Active yesterday', letter: 'R' }
              ].map((chat) => (
                <div key={chat.name} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-neutral-200 flex items-center justify-center font-bold text-gray-700">
                    {chat.letter}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-900 truncate">{chat.name}</p>
                    <p className="text-[11px] text-gray-500 truncate font-medium">{chat.msg}</p>
                  </div>
                  <span className="text-[9px] text-gray-400 shrink-0">{chat.active}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Slide 3: Profile Screen */}
          <div
            className={`absolute inset-0 flex flex-col bg-white transition-opacity duration-1000 z-10 ${
              currentSlide === 2 ? 'opacity-100 visible' : 'opacity-0 invisible'
            }`}
          >
            {/* Profile Header */}
            <div className="pt-8 pb-2 px-4 border-b border-gray-100 flex justify-between items-center bg-white">
              <span className="font-semibold text-base">instakilo_user</span>
              <div className="flex gap-4 text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </div>
            </div>

            {/* Profile Info */}
            <div className="px-4 py-4 flex items-center gap-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 p-[2px]">
                <div className="w-full h-full rounded-full bg-white p-[2px]">
                  <div className="w-full h-full rounded-full bg-gradient-to-tr from-blue-400 to-indigo-500 flex items-center justify-center font-bold text-white text-lg">
                    IK
                  </div>
                </div>
              </div>
              <div className="flex flex-1 justify-around text-center">
                <div>
                  <p className="text-sm font-bold">12</p>
                  <p className="text-[10px] text-gray-500">Posts</p>
                </div>
                <div>
                  <p className="text-sm font-bold">5.8k</p>
                  <p className="text-[10px] text-gray-500">Followers</p>
                </div>
                <div>
                  <p className="text-sm font-bold">342</p>
                  <p className="text-[10px] text-gray-500">Following</p>
                </div>
              </div>
            </div>

            <div className="px-4 pb-4">
              <p className="text-xs font-semibold">Instakilo Developer</p>
              <p className="text-xs text-gray-500">Software Engineering student.<br/>Building clones for fun! 🚀</p>
              <button className="w-full mt-3 py-1.5 bg-gray-100 hover:bg-gray-200 transition-colors text-xs font-semibold rounded-md">
                Edit Profile
              </button>
            </div>

            {/* Grid of posts */}
            <div className="flex-1 border-t border-gray-100 overflow-y-auto">
              <div className="grid grid-cols-3 gap-0.5 p-0.5">
                {[...Array(9)].map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square bg-gradient-to-tr from-purple-100 via-pink-100 to-indigo-100 hover:opacity-90 transition-opacity cursor-pointer relative"
                  >
                    <div className="absolute inset-0 bg-black/5 flex items-center justify-center text-[10px] text-neutral-600 font-medium">
                      Post {i + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom App Navbar */}
        <div className="absolute bottom-0 inset-x-0 h-12 bg-white border-t border-gray-100 flex justify-around items-center z-25 text-gray-700">
          <svg className="w-5 h-5 text-gray-900 fill-current" viewBox="0 0 24 24">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
          </svg>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <div className="w-5 h-5 rounded-full bg-neutral-200 border border-gray-300"></div>
        </div>
      </div>
    </div>
  );
}
