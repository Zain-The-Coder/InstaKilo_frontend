import React, { useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

export default function Login({ onSwitchToSignup, onLoginSuccess, showToast }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier || !password) return;

    setIsLoading(true);
    try {
      const isEmail = identifier.includes('@');
      
      const payload = {
        email: isEmail ? identifier : undefined,
        username: !isEmail ? identifier : undefined,
        password: password
      };

      if (!payload.email) delete payload.email;
      if (!payload.username) delete payload.username;

      const requestBody = {
        ...payload,
        identifier: identifier,
      };

      const data = await api.login(requestBody);
      
      showToast('Successfully logged in to Instakilo!', 'success');
      const token = data.accessToken || data.token || data.data?.accessToken || data.data?.token;
      if (token) {
        localStorage.setItem('instakilo_token', token);
      } else {
        console.warn('No token found in response:', data);
      }
      
      setTimeout(() => {
        onLoginSuccess();
      }, 500);
      
    } catch (err) {
      console.error(err);
      let errorMsg = 'Invalid credentials or login failed';
      if (err.errors && Array.isArray(err.errors)) {
        errorMsg = err.errors.map(e => e.msg || e.message).join(', ');
      } else if (Array.isArray(err)) {
        errorMsg = err.map(e => e.msg || e.message).join(', ');
      } else {
        errorMsg = err.message || err.error || errorMsg;
      }
      showToast(errorMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = identifier.trim().length >= 3 && password.length >= 6;

  return (
    <div className="w-full max-w-[350px] flex flex-col items-center">
      {/* Upper Login Box */}
      <div className="w-full bg-white border border-gray-300 rounded-md p-10 flex flex-col items-center mb-3">
        {/* Instakilo Logo */}
        <h1 className="font-cursive text-5xl mb-8 mt-2 select-none tracking-wide text-gray-800">
          Instakilo
        </h1>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="w-full space-y-2">
          {/* Identifier Input (Username, Email or Phone) */}
          <div className="relative border border-gray-300 rounded-sm bg-gray-50 focus-within:border-gray-400">
            <input
              type="text"
              id="identifier"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full px-2 pt-4 pb-1 text-xs outline-none bg-transparent text-gray-900"
              required
            />
            <label
              htmlFor="identifier"
              className={`absolute left-2 transition-all pointer-events-none text-gray-500 ${
                identifier
                  ? 'top-1 text-[9px] font-semibold'
                  : 'top-3.5 text-xs'
              }`}
            >
              Phone number, username, or email
            </label>
          </div>

          {/* Password Input */}
          <div className="relative border border-gray-300 rounded-sm bg-gray-50 focus-within:border-gray-400 flex items-center">
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-2 pt-4 pb-1 text-xs outline-none bg-transparent pr-10 text-gray-900"
              required
            />
            <label
              htmlFor="password"
              className={`absolute left-2 transition-all pointer-events-none text-gray-500 ${
                password
                  ? 'top-1 text-[9px] font-semibold'
                  : 'top-3.5 text-xs'
              }`}
            >
              Password
            </label>
            {password && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 text-xs font-semibold text-gray-700 hover:text-gray-900 focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4 text-gray-400" /> : <Eye className="w-4 h-4 text-gray-400" />}
              </button>
            )}
          </div>

          {/* Log In Button */}
          <button
            type="submit"
            disabled={!isFormValid || isLoading}
            className={`w-full py-1.5 rounded-[4px] font-semibold text-sm transition-all duration-200 flex justify-center items-center ${
              isFormValid && !isLoading
                ? 'bg-[#0095f6] hover:bg-[#1877f2] text-white cursor-pointer'
                : 'bg-[#b2dffc] text-white cursor-default'
            }`}
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Log in'}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center w-full my-6">
          <div className="flex-1 border-t border-gray-300"></div>
          <span className="px-4 text-[13px] font-semibold text-gray-500 uppercase tracking-wider">
            or
          </span>
          <div className="flex-1 border-t border-gray-300"></div>
        </div>

        {/* Facebook Login Mock */}
        <button
          type="button"
          onClick={() => showToast('Facebook authentication is not enabled for this project.', 'error')}
          className="flex items-center justify-center gap-2 text-sm font-semibold text-[#385185] hover:text-blue-950 transition-colors"
        >
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
            <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7c4.78-.75 8.44-4.9 8.44-9.9 0-5.53-4.5-10.02-10-10.02z" />
          </svg>
          Log in with Facebook
        </button>

        {/* Forgot Password */}
        <button
          type="button"
          onClick={() => navigate('/forgot-password')}
          className="text-xs text-[#00376b] hover:text-blue-950 transition-colors mt-5 cursor-pointer"
        >
          Forgot password?
        </button>
      </div>

      {/* Lower Redirect Box */}
      <div className="w-full bg-white border border-gray-300 rounded-md p-6 flex justify-center items-center text-sm">
        <span className="text-gray-600 mr-1">Don't have an account?</span>
        <button
          type="button"
          onClick={onSwitchToSignup}
          className="text-[#0095f6] hover:text-[#1877f2] font-semibold transition-colors cursor-pointer"
        >
          Sign up
        </button>
      </div>

      {/* Get App Section */}
      <div className="flex flex-col items-center mt-4">
        <span className="text-sm text-gray-700 mb-3">Get the app.</span>
        <div className="flex gap-2">
          <button
            onClick={() => showToast('App downloads are disabled.', 'error')}
            className="flex items-center gap-1.5 bg-black text-white px-3 py-2 rounded-lg cursor-pointer hover:bg-neutral-800 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.199l2.302 2.302-2.302 2.302-2.7-2.7 2.7-2.7zm-4.006-4.006L22.629 11.835l-2.302 2.302-8.635-8.635z" />
            </svg>
            <div className="flex flex-col items-start">
              <span className="text-[8px] leading-none">GET IT ON</span>
              <span className="text-xs font-semibold leading-tight">Google Play</span>
            </div>
          </button>
          <button
            onClick={() => showToast('App downloads are disabled.', 'error')}
            className="flex items-center gap-1.5 bg-black text-white px-3 py-2 rounded-lg cursor-pointer hover:bg-neutral-800 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
            </svg>
            <div className="flex flex-col items-start">
              <span className="text-[8px] leading-none">Download on the</span>
              <span className="text-xs font-semibold leading-tight">App Store</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
