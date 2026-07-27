import React, { useState, useEffect, useRef } from 'react';
import { Send, Image, Search, Loader2, Phone, Video, Info, Smile, CheckCheck, ArrowLeft } from 'lucide-react';
import { api } from '../utils/api';
import { useSocket } from '../utils/SocketContext';

export default function Messages({ me, showToast }) {
  const { socket, onlineUsers, isConnected } = useSocket();

  const [contacts, setContacts] = useState([]);
  const [isLoadingContacts, setIsLoadingContacts] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeContact, setActiveContact] = useState(null);
  const [showChat, setShowChat] = useState(false);

  const [chats, setChats] = useState({});
  const [inputMessage, setInputMessage] = useState('');
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  const messagesEndRef = useRef(null);

  // Listen for incoming messages from socket
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message) => {
      const contactId = (message.sender?._id || message.sender)?.toString();
      setChats((prev) => {
        const currentList = prev[contactId] || [];
        const filtered = currentList.filter(m => !m._id.startsWith('temp-') || m.text !== message.text);
        if (filtered.some((m) => m._id === message._id)) return prev;
        return { ...prev, [contactId]: [...filtered, message] };
      });
    };

    const handleMessageSent = (message) => {
      const contactId = (message.receiver?._id || message.receiver)?.toString();
      setChats((prev) => {
        const currentList = prev[contactId] || [];
        const filtered = currentList.filter(m => !m._id.startsWith('temp-') || m.text !== message.text);
        if (filtered.some((m) => m._id === message._id)) return prev;
        return { ...prev, [contactId]: [...filtered, message] };
      });
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('messageSent', handleMessageSent);

    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('messageSent', handleMessageSent);
    };
  }, [socket]);

  // Load contacts on mount
  useEffect(() => {
    if (me?.username) {
      loadContacts();
    }
  }, [me]);

  // Load message history when active contact changes
  useEffect(() => {
    if (activeContact?._id) {
      loadMessageHistory(activeContact._id);
    }
  }, [activeContact]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chats, activeContact]);

  const loadContacts = async () => {
    setIsLoadingContacts(true);
    try {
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

      // Remove duplicates
      const uniqueMap = new Map();
      list.forEach((item) => {
        if (item && item.username) {
          uniqueMap.set(item.username, item);
        }
      });

      const uniqueContacts = Array.from(uniqueMap.values());
      setContacts(uniqueContacts);

      // Auto-select first contact on desktop
      if (uniqueContacts.length > 0 && !activeContact && window.innerWidth >= 768) {
        setActiveContact(uniqueContacts[0]);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load contacts', 'error');
    } finally {
      setIsLoadingContacts(false);
    }
  };

  const loadMessageHistory = async (otherUserId) => {
    setIsLoadingMessages(true);
    try {
      const res = await api.getMessages(otherUserId);
      const history = res.data || res.messages || res || [];
      setChats((prev) => ({ ...prev, [otherUserId]: history }));
    } catch (err) {
      console.error('Failed to load chat history:', err);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleContactClick = (contact) => {
    setActiveContact(contact);
    setShowChat(true);
  };

  const handleBackToContacts = () => {
    setShowChat(false);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const text = inputMessage.trim();
    if (!text || !activeContact) return;

    const myId = (me?._id || me?.id)?.toString();
    const targetId = (activeContact._id || activeContact.id)?.toString();

    const tempMessage = {
      _id: 'temp-' + Date.now(),
      sender: myId,
      receiver: targetId,
      text: text,
      createdAt: new Date().toISOString(),
    };

    // Optimistically add to UI
    setChats((prev) => {
      const currentList = prev[targetId] || [];
      return { ...prev, [targetId]: [...currentList, tempMessage] };
    });

    setInputMessage('');

    if (socket && isConnected) {
      socket.emit('sendMessage', {
        senderId: myId,
        receiverId: targetId,
        text: text,
      });
    } else {
      // Fallback to HTTP POST
      try {
        const res = await api.sendMessage(targetId, { text });
        const realMsg = res.data || res.message || res;
        if (realMsg?._id) {
          setChats((prev) => {
            const currentList = prev[targetId] || [];
            const filtered = currentList.filter(m => m._id !== tempMessage._id);
            return { ...prev, [targetId]: [...filtered, realMsg] };
          });
        }
      } catch (err) {
        console.error('Failed to send message via HTTP:', err);
        showToast('Failed to send message', 'error');
      }
    }
  };

  const isOnline = (contact) => {
    const contactId = contact?._id || contact?.id;
    return onlineUsers.includes(contactId);
  };

  const filteredContacts = searchQuery.trim()
    ? contacts.filter(
        (c) =>
          c.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.fullName?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : contacts;

  const currentMessages = activeContact ? chats[activeContact._id] || [] : [];

  // ─── Shared Chat Panel JSX ────────────────────────
  const renderChatPanel = (isMobile = false) => {
    if (!activeContact) return null;
    return (
      <div className={`flex flex-col h-full bg-white dark:bg-neutral-900 ${isMobile ? 'flex md:hidden flex-1' : 'hidden md:flex flex-1'}`}>
        {/* Header */}
        <div className="p-3.5 border-b border-gray-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            {isMobile && (
              <button onClick={handleBackToContacts} className="p-1 -ml-1 cursor-pointer text-gray-700 dark:text-neutral-200">
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                {activeContact.profilePicture ? (
                  <img src={activeContact.profilePicture} alt={activeContact.username} className="w-full h-full object-cover" />
                ) : (
                  activeContact.username?.[0]?.toUpperCase() || 'U'
                )}
              </div>
              {isOnline(activeContact) && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-neutral-900"></span>
              )}
            </div>
            <div>
              <h3 className="text-xs font-bold text-gray-900 dark:text-neutral-50">{activeContact.username}</h3>
              <p className={`text-[10px] font-medium ${isOnline(activeContact) ? 'text-green-500' : 'text-gray-400'}`}>
                {isOnline(activeContact) ? 'Active now' : 'Offline'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-gray-600 dark:text-neutral-300">
            <Phone className="w-5 h-5 cursor-pointer hover:text-gray-900 dark:hover:text-white" />
            <Video className="w-5 h-5 cursor-pointer hover:text-gray-900 dark:hover:text-white" />
            {!isMobile && <Info className="w-5 h-5 cursor-pointer hover:text-gray-900 dark:hover:text-white" />}
          </div>
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-neutral-50/50 dark:bg-neutral-950/50">
          {/* Profile intro */}
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center mx-auto mb-2 overflow-hidden">
              {activeContact.profilePicture ? (
                <img src={activeContact.profilePicture} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="font-bold text-lg">{activeContact.username?.[0]?.toUpperCase()}</span>
              )}
            </div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-neutral-50">{activeContact.fullName || activeContact.username}</h4>
            <p className="text-xs text-gray-500 dark:text-neutral-400">{activeContact.username} • Instakilo</p>
          </div>

          {isLoadingMessages ? (
            <div className="flex justify-center py-4">
              <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
            </div>
          ) : currentMessages.length === 0 ? (
            <div className="text-center text-xs text-gray-400 py-4">
              Send a message to start a conversation with {activeContact.username}.
            </div>
          ) : (
            currentMessages.map((msg) => {
              const isMe = String(msg.sender?._id || msg.sender) === String(me?._id || me?.id);
              return (
                <div key={msg._id || msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                    isMe
                      ? 'bg-[#0095f6] text-white rounded-br-sm'
                      : 'bg-white dark:bg-neutral-800 text-gray-900 dark:text-neutral-100 border border-gray-100 dark:border-neutral-700/50 rounded-bl-sm'
                  }`}>
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-gray-400 mt-1 px-1 flex items-center gap-1">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {isMe && <CheckCheck className="w-3 h-3 text-blue-400" />}
                  </span>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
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
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto h-[calc(100vh-80px)] md:h-[calc(100vh-40px)] py-2 px-2 md:px-4 select-none animate-fade-in">
      <div className="w-full h-full bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl overflow-hidden flex shadow-lg">

        {/* Left Contacts Sidebar */}
        <div className={`${showChat ? 'hidden md:flex' : 'flex'} w-full md:w-80 border-r border-gray-200 dark:border-neutral-800 flex-col h-full shrink-0`}>
          {/* Header */}
          <div className="p-4 border-b border-gray-100 dark:border-neutral-800 flex items-center justify-between">
            <h2 className="font-bold text-sm md:text-base text-gray-900 dark:text-neutral-50 truncate">
              {me?.username || 'Messages'}
            </h2>
            <span className="text-xs font-semibold text-gray-400">Direct</span>
          </div>

          {/* Search */}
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
                <p className="text-xs font-semibold">No contacts found</p>
                <p className="text-[10px] mt-1 text-gray-500">Follow users to start messaging them.</p>
              </div>
            ) : (
              filteredContacts.map((contact) => {
                const isActive = activeContact?.username === contact.username;
                const contactMsgs = chats[contact._id] || [];
                const lastMsg = contactMsgs[contactMsgs.length - 1];
                const online = isOnline(contact);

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
                    <div className="relative shrink-0">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-yellow-400 to-purple-600 p-[1.5px]">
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
                      {online && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-neutral-900"></span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-900 dark:text-neutral-50 truncate">{contact.username}</p>
                      <p className="text-[11px] text-gray-500 dark:text-neutral-400 truncate">
                        {lastMsg ? lastMsg.text : (online ? 'Active now' : contact.fullName || 'Tap to message')}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Pane — Mobile (with back button) */}
        {showChat && renderChatPanel(true)}

        {/* Chat Pane — Desktop (always visible) */}
        {activeContact ? (
          renderChatPanel(false)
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
