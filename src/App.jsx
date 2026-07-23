import React, { useState, useEffect } from 'react';
import PhoneMockup from './components/PhoneMockup';
import Login from './components/Login';
import Signup from './components/Signup';
import Home from './components/Home';
import Toast from './components/Toast';

function App() {
  const [view, setView] = useState('login'); // 'login' | 'signup' | 'home'
  const [toast, setToast] = useState({ message: '', type: 'success' });

  // Auto-login if token is already stored
  useEffect(() => {
    const token = localStorage.getItem('instakilo_token');
    if (token) {
      setView('home');
    }
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const clearToast = () => {
    setToast({ message: '', type: 'success' });
  };

  const handleLoginSuccess = () => {
    setView('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('instakilo_token');
    setView('login');
    showToast('Logged out successfully', 'success');
  };

  // If view is 'home', render the Instagram-like Home layout without the login wrappers
  if (view === 'home') {
    return (
      <div className="bg-white min-h-screen">
        <Toast message={toast.message} type={toast.type} onClose={clearToast} />
        <Home onLogout={handleLogout} showToast={showToast} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-neutral-50 text-neutral-900 font-sans">
      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={clearToast}
      />

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center py-10 px-4">
        <div className="flex items-center justify-center gap-8 max-w-[800px] w-full">
          {/* Left Side: Mockup (Hidden on mobile) */}
          <div className="hidden md:block shrink-0 animate-fade-in">
            <PhoneMockup />
          </div>

          {/* Right Side: Forms (Login / Signup) */}
          <div className="flex-1 max-w-[350px] flex flex-col items-center justify-center min-h-[580px] transition-all duration-300">
            {view === 'login' ? (
              <div className="w-full animate-fade-in-up">
                <Login
                  onSwitchToSignup={() => setView('signup')}
                  onLoginSuccess={handleLoginSuccess}
                  showToast={showToast}
                />
              </div>
            ) : (
              <div className="w-full animate-fade-in-up">
                <Signup
                  onSwitchToLogin={() => setView('login')}
                  showToast={showToast}
                />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 px-4 bg-neutral-50 border-t border-neutral-100 flex flex-col items-center gap-4 text-xs text-gray-500">
        {/* Footer Navigation */}
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-center max-w-xl">
          {['Meta', 'About', 'Blog', 'Jobs', 'Help', 'API', 'Privacy', 'Terms', 'Locations', 'Instakilo Lite', 'Contact Uploading & Non-Users', 'Meta Verified'].map((link) => (
            <a key={link} href="#" className="hover:underline" onClick={(e) => e.preventDefault()}>
              {link}
            </a>
          ))}
        </div>

        {/* Language & Copyright */}
        <div className="flex gap-4 items-center">
          <select className="bg-transparent border-none outline-none cursor-pointer text-gray-500 font-medium">
            <option>English</option>
            <option>Español</option>
            <option>Français</option>
            <option>Deutsch</option>
          </select>
          <span>© 2026 Instakilo from AG Computers</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
