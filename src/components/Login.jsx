import React, { useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

export default function Login({ onSwitchToSignup, onLoginSuccess, showToast }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier || !password) return;

    setIsLoading(true);
    try {
      const isEmail = identifier.includes('@');
      
      // We will send both email and username field matching the identifier, 
      // or a general identifier depending on backend expectation.
      const payload = {
        email: isEmail ? identifier : undefined,
        username: !isEmail ? identifier : undefined,
        password: password
      };

      // Clean undefined fields
      if (!payload.email) delete payload.email;
      if (!payload.username) delete payload.username;

      // If the backend expects a generic 'email' or 'username' or 'identifier',
      // we can also pass a fallback to ensure maximum compatibility.
      const requestBody = {
        ...payload,
        identifier: identifier, // fallback
      };

      const response = await fetch('https://instakilo-production.up.railway.app/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok) {
        showToast('Successfully logged in to Instakilo!', 'success');
        console.log('Login success:', data);
        // Save token to localStorage
        if (data.token || (data.data && data.data.token)) {
          localStorage.setItem('instakilo_token', data.token || data.data.token);
        }
        setTimeout(() => {
          onLoginSuccess();
        }, 1000);
      } else {
        // Extract validation errors if returned as an array or object
        let errorMsg = 'Invalid credentials or login failed';
        if (data.errors && Array.isArray(data.errors)) {
          errorMsg = data.errors.map(err => err.msg || err.message).join(', ');
        } else if (Array.isArray(data)) {
          errorMsg = data.map(err => err.msg || err.message).join(', ');
        } else {
          errorMsg = data.message || data.error || errorMsg;
        }
        showToast(errorMsg, 'error');
        console.error('Login validation failed:', data);
      }
    } catch (err) {
      console.error(err);
      showToast('Connection to Instakilo API failed. Please try again.', 'error');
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
              className="w-full px-2 pt-4 pb-1 text-xs outline-none bg-transparent"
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
              className="w-full px-2 pt-4 pb-1 text-xs outline-none bg-transparent pr-10"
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
          onClick={() => showToast('Password reset functionality is under development.', 'error')}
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
          <img
            src="https://static.cdninstagram.com/rsrc.php/v3/yz/r/c5Rp7Ym_I0g.png"
            alt="Google Play"
            className="h-10 cursor-pointer object-contain"
            onClick={() => showToast('App downloads are disabled.', 'error')}
          />
          <img
            src="https://static.cdninstagram.com/rsrc.php/v3/yu/r/EHY6QnZYdNX.png"
            alt="Microsoft Store"
            className="h-10 cursor-pointer object-contain"
            onClick={() => showToast('App downloads are disabled.', 'error')}
          />
        </div>
      </div>
    </div>
  );
}
