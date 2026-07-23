import React, { useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

export default function Signup({ onSwitchToLogin, showToast }) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const getPasswordStrength = () => {
    if (!password) return { text: '', color: 'bg-transparent', width: 'w-0' };
    let strength = 0;
    if (password.length >= 6) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;

    if (strength <= 1) return { text: 'Weak', color: 'bg-red-500', width: 'w-1/4' };
    if (strength === 2) return { text: 'Fair', color: 'bg-yellow-500', width: 'w-2/4' };
    if (strength === 3) return { text: 'Good', color: 'bg-blue-500', width: 'w-3/4' };
    return { text: 'Strong', color: 'bg-green-500', width: 'w-full' };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !phone || !fullName || !username || !password) return;

    setIsLoading(true);
    try {
      const requestBody = {
        email: email,
        phoneNumber: phone,
        fullName: fullName,
        username: username,
        password: password,
      };

      const response = await fetch('https://instakilo-production.up.railway.app/api/v1/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok) {
        showToast('Registration successful! Please log in.', 'success');
        console.log('Signup success:', data);
        setTimeout(() => {
          onSwitchToLogin();
        }, 1500);
      } else {
        // Extract validation errors if returned as an array or object
        let errorMsg = 'Registration failed. Check inputs.';
        if (data.errors && Array.isArray(data.errors)) {
          errorMsg = data.errors.map(err => err.msg || err.message).join(', ');
        } else if (Array.isArray(data)) {
          errorMsg = data.map(err => err.msg || err.message).join(', ');
        } else {
          errorMsg = data.message || data.error || errorMsg;
        }
        showToast(errorMsg, 'error');
        console.error('Registration validation failed:', data);
      }
    } catch (err) {
      console.error(err);
      showToast('Connection to Instakilo API failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid =
    email.trim().length >= 4 &&
    phone.trim().length >= 4 &&
    fullName.trim().length >= 2 &&
    username.trim().length >= 3 &&
    password.length >= 6;

  const strength = getPasswordStrength();

  return (
    <div className="w-full max-w-[350px] flex flex-col items-center">
      {/* Upper Signup Box */}
      <div className="w-full bg-white border border-gray-300 rounded-md p-10 flex flex-col items-center mb-3">
        {/* Instakilo Logo */}
        <h1 className="font-cursive text-5xl mb-4 mt-2 select-none tracking-wide text-gray-800">
          Instakilo
        </h1>

        {/* Promo text */}
        <p className="text-gray-500 font-semibold text-center text-sm mb-6 leading-tight">
          Sign up to see photos and videos from your friends.
        </p>

        {/* Facebook Login Mock */}
        <button
          type="button"
          onClick={() => showToast('Facebook registration is not enabled.', 'error')}
          className="w-full py-1.5 bg-[#0095f6] hover:bg-[#1877f2] transition-colors rounded-[4px] flex items-center justify-center gap-2 text-sm font-semibold text-white mb-4 cursor-pointer"
        >
          <svg className="w-5 h-5 fill-current text-white" viewBox="0 0 24 24">
            <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7c4.78-.75 8.44-4.9 8.44-9.9 0-5.53-4.5-10.02-10-10.02z" />
          </svg>
          Log in with Facebook
        </button>

        {/* Divider */}
        <div className="flex items-center w-full mb-6">
          <div className="flex-1 border-t border-gray-300"></div>
          <span className="px-4 text-[13px] font-semibold text-gray-500 uppercase tracking-wider">
            or
          </span>
          <div className="flex-1 border-t border-gray-300"></div>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="w-full space-y-2">
          {/* Email Input */}
          <div className="relative border border-gray-300 rounded-sm bg-gray-50 focus-within:border-gray-400">
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-2 pt-4 pb-1 text-xs outline-none bg-transparent"
              required
            />
            <label
              htmlFor="email"
              className={`absolute left-2 transition-all pointer-events-none text-gray-500 ${
                email
                  ? 'top-1 text-[9px] font-semibold'
                  : 'top-3.5 text-xs'
              }`}
            >
              Email Address
            </label>
          </div>

          {/* Phone Input */}
          <div className="relative border border-gray-300 rounded-sm bg-gray-50 focus-within:border-gray-400">
            <input
              type="tel"
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-2 pt-4 pb-1 text-xs outline-none bg-transparent"
              required
            />
            <label
              htmlFor="phone"
              className={`absolute left-2 transition-all pointer-events-none text-gray-500 ${
                phone
                  ? 'top-1 text-[9px] font-semibold'
                  : 'top-3.5 text-xs'
              }`}
            >
              Phone Number
            </label>
          </div>

          {/* Full Name Input */}
          <div className="relative border border-gray-300 rounded-sm bg-gray-50 focus-within:border-gray-400">
            <input
              type="text"
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-2 pt-4 pb-1 text-xs outline-none bg-transparent"
              required
            />
            <label
              htmlFor="fullName"
              className={`absolute left-2 transition-all pointer-events-none text-gray-500 ${
                fullName
                  ? 'top-1 text-[9px] font-semibold'
                  : 'top-3.5 text-xs'
              }`}
            >
              Full Name
            </label>
          </div>

          {/* Username Input */}
          <div className="relative border border-gray-300 rounded-sm bg-gray-50 focus-within:border-gray-400">
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-2 pt-4 pb-1 text-xs outline-none bg-transparent"
              required
            />
            <label
              htmlFor="username"
              className={`absolute left-2 transition-all pointer-events-none text-gray-500 ${
                username
                  ? 'top-1 text-[9px] font-semibold'
                  : 'top-3.5 text-xs'
              }`}
            >
              Username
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

          {/* Password Strength Indicator */}
          {password && (
            <div className="pt-1">
              <div className="flex justify-between items-center text-[10px] text-gray-500 mb-1">
                <span>Password Strength:</span>
                <span className="font-semibold">{strength.text}</span>
              </div>
              <div className="h-1 w-full bg-gray-200 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-300 ${strength.color} ${strength.width}`}></div>
              </div>
            </div>
          )}

          {/* Legal Notice */}
          <p className="text-[11px] text-gray-500 text-center py-2 leading-snug">
            People who use our service may have uploaded your contact information to Instakilo. <span className="text-[#00376b] font-semibold cursor-pointer">Learn More</span>
          </p>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!isFormValid || isLoading}
            className={`w-full py-1.5 rounded-[4px] font-semibold text-sm transition-all duration-200 flex justify-center items-center ${
              isFormValid && !isLoading
                ? 'bg-[#0095f6] hover:bg-[#1877f2] text-white cursor-pointer'
                : 'bg-[#b2dffc] text-white cursor-default'
            }`}
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign up'}
          </button>
        </form>
      </div>

      {/* Lower Redirect Box */}
      <div className="w-full bg-white border border-gray-300 rounded-md p-6 flex justify-center items-center text-sm">
        <span className="text-gray-600 mr-1">Have an account?</span>
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-[#0095f6] hover:text-[#1877f2] font-semibold transition-colors cursor-pointer"
        >
          Log in
        </button>
      </div>
    </div>
  );
}
