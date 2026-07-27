import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

const BASE_URL = 'https://instakilo-production-b057.up.railway.app';

// Safe default so destructuring never crashes
const SocketContext = createContext({ socket: null, onlineUsers: [], isConnected: false });

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  // If somehow called outside provider, return safe defaults
  if (!ctx) return { socket: null, onlineUsers: [], isConnected: false };
  return ctx;
};

export function SocketProvider({ children, userId }) {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    // Clean up old socket if exists
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
      setSocket(null);
      setIsConnected(false);
    }

    if (!userId) return;

    console.log('🔌 Creating socket connection for userId:', userId);

    const newSocket = io(BASE_URL, {
      query: { userId },
      transports: ['polling', 'websocket'],
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    newSocket.on('connect', () => {
      console.log('✅ Socket connected:', newSocket.id);
      setIsConnected(true);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
      setIsConnected(false);
    });

    newSocket.on('getOnlineUsers', (users) => {
      console.log('👥 Online users:', users);
      setOnlineUsers(users);
    });

    newSocket.on('connect_error', (err) => {
      console.warn('⚠️ Socket connection error:', err.message);
      setIsConnected(false);
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    return () => {
      console.log('🔌 Cleaning up socket');
      newSocket.close();
      socketRef.current = null;
      setSocket(null);
      setIsConnected(false);
    };
  }, [userId]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
}
