import React, { useState, useEffect } from 'react';
import { Send, Image, Search, Loader2, Phone, Video, Info, Smile, CheckCheck, ArrowLeft } from 'lucide-react';
import { api } from '../utils/api';

export default function Messages({ me, showToast }) {
  const [contacts, setContacts] = useState([]);
  const [isLoadingContacts, setIsLoadingContacts] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeContact, setActiveContact] = useState(null);
  const [showChat, setShowChat] = useState(false); // Controls mobile view

  // Local Chat Messages indexed by contact username
  const [chats, setChats] = useState({});
  const [inputMessage, setInputMessage] = useState('');

  useEffect(() => {
    if (me?.username) {
      loadContacts();
    }
  }, [me]);

  const loadContacts = async () => {
    setIsLoadingContacts(true);
    try {
      // Fetch both followers and following list
      const [followersRes, followingRes] = await Promise.allSettled([
        api.getFollowers(me.username),
        api.getFollowing(me.username),
      ]);

      let list = [];
      if (followersRes.status === 'fulfilled') {
        const followers = followersRes.value.data || followersRes.value.followers || followersRes.value || [];
        list.push(...followers);
      }
      if (followingRes.status === 'fulfilled') {
        const following = followingRes.value.data || followingRes.value.following || followingRes.value || [];
        list.push(...following);
      }

      // Remove duplicates by _id or username
      const uniqueMap = new Map();
      list.forEach((item) => {
        if (item && item.username) {
          uniqueMap.set(item.username, item);
        }
      });

      const uniqueContacts = Array.from(uniqueMap.values());
      setContacts(uniqueContacts);
      // On desktop, auto-select first contact
      if (uniqueContacts.length > 0 && !activeContact) {
        setActiveContact(uniqueContacts[0]);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load contacts', 'error');
    } finally {
      setIsLoadingContacts(false);
    }
  };

  const handleContactClick = (contact) => {
    setActiveContact(contact);
    setShowChat(true); // Show chat panel on mobile
  };

  const handleBackToContacts = () => {
    setShowChat(false);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || !activeContact) return;

    const newMsg = {
      id: Date.now(),
      sender: 'me',
      text: inputMessage.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChats((prev) => ({
      ...prev,
      [activeContact.username]: [...(prev[activeContact.username] || []), newMsg],
    }));

    setInputMessage('');
  };

  const filteredContacts = searchQuery.trim()
    ? contacts.filter(
        (c) =>
          c.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.fullName?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : contacts;

  const currentMessages = activeContact ? chats[activeContact.username] || [] : [];

  return (
    <div className="w-full max-w-5xl mx-auto h-[calc(100vh-80px)] md:h-[calc(100vh-40px)] py-2 px-2 md:px-4 select-none animate-fade-in">
      <div className="w-full h-full bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl overflow-hidden flex shadow-lg">
        {/* Left Contacts Sidebar — hidden on mobile when chat is open */}
        <div className={`${showChat ? 'hidden md:flex' : 'flex'} w-full md:w-80 border-r border-gray-200 dark:border-neutral-800 flex-col h-full shrink-0`}>
          {/* Header */}
          <div className="p-4 border-b border-gray-100 dark:border-neutral-800 flex items-center justify-between">
            <h2 className="font-bold text-sm md:text-base text-gray-900 dark:text-neutral-50 truncate">
              {me?.username || 'Messages'}
            </h2>
            <span className="text-xs font-semibold text-gray-400">Direct</span>
          </div>

          {/* Search Contacts Input */}
          <div className="p-3 border-b border-gray-100 dark:border-neutral-800">
            <div className="relative flex items-center border border-gray-200 dark:border-neutral-700 rounded-xl bg-gray-50 dark:bg-neutral-800 focus-within:border-gray-400">
              <Search className="w-4 h-4 text-gray-400 ml-3 shrink-0" />
              <input
                type="text"
                placeholder="Search messages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-2 py-1.5 text-xs outline-none bg-transparent text-gray-900 dark:text-neutral-50"
              />
            </div>
          </div>

          {/* Contacts List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-none">
            {isLoadingContacts ? (
              <div className="flex justify-center items-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="text-center py-12 px-4 text-gray-400">
                <p className="text-xs font-semibold">No followers or following found</p>
                <p className="text-[10px] mt-1 text-gray-500">Follow users to start messaging them.</p>
              </div>
            ) : (
              filteredContacts.map((contact) => {
                const isActive = activeContact?.username === contact.username;
                const contactMsgs = chats[contact.username] || [];
                const lastMsg = contactMsgs[contactMsgs.length - 1];

                return (
                  <div
                    key={contact._id || contact.username}
                    onClick={() => handleContactClick(contact)}
                    className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-neutral-100 dark:bg-neutral-800'
                        : 'hover:bg-gray-50 dark:hover:bg-neutral-800/50'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-yellow-400 to-purple-600 p-[1.5px] shrink-0">
                      <div className="w-full h-full rounded-full bg-white dark:bg-neutral-900 p-[1px]">
                        {contact.profilePicture ? (
                          <img src={contact.profilePicture} alt={contact.username} className="w-full h-full rounded-full object-cover" />
                        ) : (
                          <div className="w-full h-full rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-gray-700 dark:text-gray-300 text-xs">
                            {contact.username?.[0]?.toUpperCase() || 'U'}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-900 dark:text-neutral-50 truncate">{contact.username}</p>
                      <p className="text-[11px] text-gray-500 dark:text-neutral-400 truncate">
                        {lastMsg ? lastMsg.text : contact.fullName || 'Active now'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Active Chat Pane — shown on mobile only when chat is open */}
        {activeContact && showChat ? (
          <div className="flex md:hidden flex-1 flex-col h-full bg-white dark:bg-neutral-900">
            {/* Mobile Chat Header with Back button */}
            <div className="p-3.5 border-b border-gray-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <button onClick={handleBackToContacts} className="p-1 -ml-1 cursor-pointer text-gray-700 dark:text-neutral-200">
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="w-9 h-9 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                  {activeContact.profilePicture ? (
                    <img src={activeContact.profilePicture} alt={activeContact.username} className="w-full h-full object-cover" />
                  ) : (
                    activeContact.username?.[0]?.toUpperCase() || 'U'
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-gray-900 dark:text-neutral-50">{activeContact.username}</h3>
                  <p className="text-[10px] text-green-500 font-medium">Active now</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-gray-600 dark:text-neutral-300">
                <Phone className="w-5 h-5 cursor-pointer hover:text-gray-900 dark:hover:text-white" />
                <Video className="w-5 h-5 cursor-pointer hover:text-gray-900 dark:hover:text-white" />
              </div>
            </div>

            {/* Chat Messages Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-neutral-50/50 dark:bg-neutral-950/50">
              <div className="text-center py-6">
                <div className="w-16 h-16 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center mx-auto mb-2 overflow-hidden">
                  {activeContact.profilePicture ? (
                    <img src={activeContact.profilePicture} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-bold text-lg">{activeContact.username?.[0]?.toUpperCase()}</span>
                  )}
                </div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-neutral-50">{activeContact.fullName}</h4>
                <p className="text-xs text-gray-500 dark:text-neutral-400">{activeContact.username} • Instakilo</p>
              </div>

              {currentMessages.length === 0 ? (
                <div className="text-center text-xs text-gray-400 py-4">
                  Send a message to start a conversation with {activeContact.username}.
                </div>
              ) : (
                currentMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        msg.sender === 'me'
                          ? 'bg-[#0095f6] text-white rounded-br-xs'
                          : 'bg-white dark:bg-neutral-800 text-gray-900 dark:text-neutral-100 border border-gray-100 dark:border-neutral-700/50 rounded-bl-xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-gray-400 mt-1 px-1 flex items-center gap-1">
                      {msg.time} {msg.sender === 'me' && <CheckCheck className="w-3 h-3 text-blue-400" />}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-100 dark:border-neutral-800 flex items-center gap-3 shrink-0">
              <Smile className="w-5 h-5 text-gray-400 shrink-0 cursor-pointer" />
              <input
                type="text"
                placeholder="Message..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="flex-1 bg-gray-100 dark:bg-neutral-800 text-xs px-4 py-2.5 rounded-full outline-none text-gray-900 dark:text-neutral-50"
              />
              {inputMessage.trim() ? (
                <button type="submit" className="text-xs font-bold text-[#0095f6] hover:text-blue-700 cursor-pointer">
                  Send
                </button>
              ) : (
                <Image className="w-5 h-5 text-gray-400 shrink-0 cursor-pointer" />
              )}
            </form>
          </div>
        ) : null}

        {/* Desktop Chat Pane — always visible on desktop */}
        {activeContact ? (
          <div className="hidden md:flex flex-1 flex-col h-full bg-white dark:bg-neutral-900">
            {/* Active Contact Header */}
            <div className="p-3.5 border-b border-gray-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                  {activeContact.profilePicture ? (
                    <img src={activeContact.profilePicture} alt={activeContact.username} className="w-full h-full object-cover" />
                  ) : (
                    activeContact.username?.[0]?.toUpperCase() || 'U'
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-gray-900 dark:text-neutral-50">{activeContact.username}</h3>
                  <p className="text-[10px] text-green-500 font-medium">Active now</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-gray-600 dark:text-neutral-300">
                <Phone className="w-5 h-5 cursor-pointer hover:text-gray-900 dark:hover:text-white" />
                <Video className="w-5 h-5 cursor-pointer hover:text-gray-900 dark:hover:text-white" />
                <Info className="w-5 h-5 cursor-pointer hover:text-gray-900 dark:hover:text-white" />
              </div>
            </div>

            {/* Chat Messages Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-neutral-50/50 dark:bg-neutral-950/50">
              <div className="text-center py-6">
                <div className="w-16 h-16 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center mx-auto mb-2 overflow-hidden">
                  {activeContact.profilePicture ? (
                    <img src={activeContact.profilePicture} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-bold text-lg">{activeContact.username?.[0]?.toUpperCase()}</span>
                  )}
                </div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-neutral-50">{activeContact.fullName}</h4>
                <p className="text-xs text-gray-500 dark:text-neutral-400">{activeContact.username} • Instakilo</p>
              </div>

              {currentMessages.length === 0 ? (
                <div className="text-center text-xs text-gray-400 py-4">
                  Send a message to start a conversation with {activeContact.username}.
                </div>
              ) : (
                currentMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        msg.sender === 'me'
                          ? 'bg-[#0095f6] text-white rounded-br-xs'
                          : 'bg-white dark:bg-neutral-800 text-gray-900 dark:text-neutral-100 border border-gray-100 dark:border-neutral-700/50 rounded-bl-xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-gray-400 mt-1 px-1 flex items-center gap-1">
                      {msg.time} {msg.sender === 'me' && <CheckCheck className="w-3 h-3 text-blue-400" />}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-100 dark:border-neutral-800 flex items-center gap-3 shrink-0">
              <Smile className="w-5 h-5 text-gray-400 shrink-0 cursor-pointer" />
              <input
                type="text"
                placeholder="Message..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="flex-1 bg-gray-100 dark:bg-neutral-800 text-xs px-4 py-2.5 rounded-full outline-none text-gray-900 dark:text-neutral-50"
              />
              {inputMessage.trim() ? (
                <button type="submit" className="text-xs font-bold text-[#0095f6] hover:text-blue-700 cursor-pointer">
                  Send
                </button>
              ) : (
                <Image className="w-5 h-5 text-gray-400 shrink-0 cursor-pointer" />
              )}
            </form>
          </div>
        ) : (
          <div className="hidden md:flex flex-1 flex-col items-center justify-center p-8 text-center bg-white dark:bg-neutral-900">
            <Send className="w-16 h-16 stroke-[1] text-gray-400 mb-3" />
            <h3 className="text-base font-bold text-gray-900 dark:text-neutral-50">Your Messages</h3>
            <p className="text-xs text-gray-500 dark:text-neutral-400 mt-1 max-w-xs">
              Send private photos and messages to a friend or group.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
