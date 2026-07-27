import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import PhoneMockup from './components/PhoneMockup';
import Login from './components/Login';
import Signup from './components/Signup';
import Home from './components/Home';
import Feed from './components/Feed';
import UserProfile from './components/UserProfile';
import UserEdit from './components/UserEdit';
import Toast from './components/Toast';
import Explore from './components/Explore';
import ForgotPassword from './components/ForgotPassword';
import Notifications from './components/Notifications';
import Messages from './components/Messages';
import { SocketProvider } from './utils/SocketContext';

function App() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('instakilo_token'));
  const [me, setMe] = useState(null);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  useEffect(() => {
    const token = localStorage.getItem('instakilo_token');
    setIsAuthenticated(!!token);
  }, []);

  // Initialize theme on app load
  useEffect(() => {
    const savedTheme = localStorage.getItem('instakilo_theme');
    const root = document.documentElement;
    if (savedTheme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else if (savedTheme === 'light') {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const clearToast = () => {
    setToast({ message: '', type: 'success' });
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    navigate('/feed');
  };

  const handleLogout = () => {
    localStorage.removeItem('instakilo_token');
    setIsAuthenticated(false);
    setMe(null);
    navigate('/login');
    showToast('Logged out successfully', 'success');
  };

  return (
    <div className="bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 min-h-screen transition-colors duration-200">
      <Toast message={toast.message} type={toast.type} onClose={clearToast} />

      <Routes>
        {/* Unauthenticated Routes */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/feed" replace />
            ) : (
              <div className="min-h-screen flex flex-col justify-between py-4 md:py-8 px-4">
                <main className="flex-1 flex items-center justify-center">
                  <div className="flex items-center justify-center gap-8 max-w-[800px] w-full">
                    <div className="hidden md:block shrink-0 animate-fade-in">
                      <PhoneMockup />
                    </div>
                    <div className="flex-1 max-w-[350px] flex flex-col items-center justify-center min-h-[580px]">
                      <div className="w-full animate-fade-in-up">
                        <Login
                          onSwitchToSignup={() => navigate('/signup')}
                          onLoginSuccess={handleLoginSuccess}
                          showToast={showToast}
                        />
                      </div>
                    </div>
                  </div>
                </main>
                <Footer />
              </div>
            )
          }
        />

        <Route
          path="/signup"
          element={
            isAuthenticated ? (
              <Navigate to="/feed" replace />
            ) : (
              <div className="min-h-screen flex flex-col justify-between py-4 md:py-8 px-4">
                <main className="flex-1 flex items-center justify-center">
                  <div className="flex items-center justify-center gap-8 max-w-[800px] w-full">
                    <div className="hidden md:block shrink-0 animate-fade-in">
                      <PhoneMockup />
                    </div>
                    <div className="flex-1 max-w-[350px] flex flex-col items-center justify-center min-h-[580px]">
                      <div className="w-full animate-fade-in-up">
                        <Signup
                          onSwitchToLogin={() => navigate('/login')}
                          showToast={showToast}
                        />
                      </div>
                    </div>
                  </div>
                </main>
                <Footer />
              </div>
            )
          }
        />

        <Route 
          path="/forgot-password" 
          element={
            isAuthenticated ? <Navigate to="/feed" replace /> : (
              <div className="min-h-screen flex flex-col justify-between py-4 md:py-8 px-4">
                <main className="flex-1 flex items-center justify-center">
                  <ForgotPassword showToast={showToast} onBackToLogin={() => navigate('/login')} />
                </main>
                <Footer />
              </div>
            )
          } 
        />

        {/* Authenticated Dashboard Routes */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <SocketProvider userId={me?._id || me?.id}>
                <Home onLogout={handleLogout} setMe={setMe} me={me} showToast={showToast} />
              </SocketProvider>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          <Route index element={<Navigate to="/feed" replace />} />
          <Route path="feed" element={<Feed me={me} showToast={showToast} />} />
          <Route path="explore" element={<Explore me={me} showToast={showToast} />} />
          <Route path="notifications" element={<Notifications me={me} showToast={showToast} />} />
          <Route path="messages" element={<Messages me={me} showToast={showToast} />} />
          <Route path="me" element={<UserProfile loggedInUser={me} showToast={showToast} />} />
          <Route path="accounts/edit" element={<UserEdit user={me} onSaveSuccess={setMe} showToast={showToast} />} />
          <Route path=":username" element={<UserProfile loggedInUser={me} showToast={showToast} />} />
        </Route>

        {/* Catch All redirects */}
        <Route path="*" element={<Navigate to={isAuthenticated ? "/feed" : "/login"} replace />} />
      </Routes>
    </div>
  );
}

// Simple Shared Footer for Auth forms
function Footer() {
  return (
    <footer className="py-6 px-4 bg-transparent border-t border-neutral-200 dark:border-neutral-800 flex flex-col items-center gap-4 text-xs text-gray-500">
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-center max-w-xl">
        {['Meta', 'About', 'Blog', 'Jobs', 'Help', 'API', 'Privacy', 'Terms', 'Locations', 'Instakilo Lite', 'Contact Uploading & Non-Users', 'Meta Verified'].map((link) => (
          <a key={link} href="#" className="hover:underline" onClick={(e) => e.preventDefault()}>
            {link}
          </a>
        ))}
      </div>
      <div className="flex gap-4 items-center">
        <select className="bg-transparent border-none outline-none cursor-pointer text-gray-500 font-medium">
          <option>English</option>
          <option>Español</option>
          <option>Français</option>
        </select>
        <span>© 2026 Instakilo from AG Computers</span>
      </div>
    </footer>
  );
}

export default App;
