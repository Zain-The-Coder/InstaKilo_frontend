import React, { useState } from 'react';
import { Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { api } from '../utils/api';

const ForgotPassword = ({ showToast, onBackToLogin }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Step 1 state
  const [username, setUsername] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  
  // Step 2 state
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!username || !phoneNumber) {
      showToast('Please enter both username and phone number', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.forgotPassword({ username, phoneNumber });
      if (res.success) {
        showToast('OTP sent successfully!');
        setStep(2);
      } else {
        showToast(res.message || 'Failed to send OTP', 'error');
      }
    } catch (error) {
      showToast('An error occurred. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp || !newPassword) {
      showToast('Please fill all fields', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.resetPassword({ username, otp, newPassword });
      if (res.success) {
        showToast('Password reset successfully! You can now log in.');
        onBackToLogin();
      } else {
        showToast(res.message || 'Failed to reset password', 'error');
      }
    } catch (error) {
      showToast('An error occurred. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-sm mx-auto">
      <div className="bg-white dark:bg-neutral-900 border border-gray-300 dark:border-neutral-800 p-8 w-full rounded-[1px] mb-3 flex flex-col items-center">
        
        {step === 1 ? (
          <>
            <div className="w-24 h-24 border-2 border-black dark:border-white rounded-full flex items-center justify-center mb-4">
              <Lock className="w-12 h-12 text-black dark:text-white" strokeWidth={1.5} />
            </div>
            
            <h2 className="text-gray-900 dark:text-neutral-50 font-semibold text-base mb-2">
              Trouble logging in?
            </h2>
            
            <p className="text-sm text-gray-500 dark:text-neutral-400 text-center mb-4 px-2">
              Enter your username and phone number and we'll send you an OTP to get back into your account.
            </p>

            <form onSubmit={handleSendOTP} className="w-full flex flex-col gap-2">
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-neutral-950 border border-gray-300 dark:border-neutral-800 rounded-sm px-2 pt-3 pb-1 text-xs outline-none focus:border-gray-400 peer text-gray-900 dark:text-neutral-50"
                  required
                />
                <label className={`absolute left-2 text-gray-500 dark:text-neutral-400 transition-all duration-200 pointer-events-none ${
                  username ? 'text-[10px] top-1' : 'text-xs top-2.5'
                }`}>
                  Username
                </label>
              </div>
              
              <div className="relative">
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-neutral-950 border border-gray-300 dark:border-neutral-800 rounded-sm px-2 pt-3 pb-1 text-xs outline-none focus:border-gray-400 peer text-gray-900 dark:text-neutral-50"
                  required
                />
                <label className={`absolute left-2 text-gray-500 dark:text-neutral-400 transition-all duration-200 pointer-events-none ${
                  phoneNumber ? 'text-[10px] top-1' : 'text-xs top-2.5'
                }`}>
                  Phone Number
                </label>
              </div>

              <button
                type="submit"
                disabled={loading || !username || !phoneNumber}
                className="w-full bg-[#0095f6] hover:bg-[#1877f2] text-white font-semibold rounded-lg py-1.5 mt-2 disabled:opacity-70 flex justify-center items-center transition-colors h-8"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send OTP'}
              </button>
            </form>

            <div className="flex items-center w-full my-4">
              <div className="flex-1 h-px bg-gray-300 dark:bg-neutral-800"></div>
              <span className="px-4 text-xs font-semibold text-gray-500 dark:text-neutral-400 uppercase">OR</span>
              <div className="flex-1 h-px bg-gray-300 dark:bg-neutral-800"></div>
            </div>

            <button 
              onClick={onBackToLogin}
              className="text-sm font-semibold text-gray-900 dark:text-neutral-50 hover:text-gray-500 transition-colors"
            >
              Create new account
            </button>
          </>
        ) : (
          <>
            <div className="w-24 h-24 border-2 border-black dark:border-white rounded-full flex items-center justify-center mb-4">
              <Lock className="w-12 h-12 text-black dark:text-white" strokeWidth={1.5} />
            </div>
            
            <h2 className="text-gray-900 dark:text-neutral-50 font-semibold text-base mb-2">
              Enter OTP
            </h2>
            
            <p className="text-sm text-gray-500 dark:text-neutral-400 text-center mb-4 px-2">
              Enter the OTP sent to your phone and your new password.
            </p>

            <form onSubmit={handleResetPassword} className="w-full flex flex-col gap-2">
              <div className="relative">
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-neutral-950 border border-gray-300 dark:border-neutral-800 rounded-sm px-2 pt-3 pb-1 text-xs outline-none focus:border-gray-400 peer text-gray-900 dark:text-neutral-50"
                  required
                />
                <label className={`absolute left-2 text-gray-500 dark:text-neutral-400 transition-all duration-200 pointer-events-none ${
                  otp ? 'text-[10px] top-1' : 'text-xs top-2.5'
                }`}>
                  OTP Code
                </label>
              </div>
              
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-neutral-950 border border-gray-300 dark:border-neutral-800 rounded-sm px-2 pr-8 pt-3 pb-1 text-xs outline-none focus:border-gray-400 peer text-gray-900 dark:text-neutral-50"
                  required
                />
                <label className={`absolute left-2 text-gray-500 dark:text-neutral-400 transition-all duration-200 pointer-events-none ${
                  newPassword ? 'text-[10px] top-1' : 'text-xs top-2.5'
                }`}>
                  New Password
                </label>
                {newPassword && (
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-2.5 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || !otp || !newPassword}
                className="w-full bg-[#0095f6] hover:bg-[#1877f2] text-white font-semibold rounded-lg py-1.5 mt-2 disabled:opacity-70 flex justify-center items-center transition-colors h-8"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Reset Password'}
              </button>
            </form>
          </>
        )}
      </div>
      
      {/* Back to Login Footer */}
      <div className="w-full border-t border-gray-300 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-900 py-3">
        <button
          onClick={onBackToLogin}
          className="w-full font-semibold text-sm text-gray-900 dark:text-neutral-50 hover:text-gray-500 transition-colors"
        >
          Back to login
        </button>
      </div>
    </div>
  );
};

export default ForgotPassword;
