import React, { useState } from 'react';
import { Lock, CheckCircle2, ArrowRight, X } from 'lucide-react';
import { api } from '../../services/api';

interface ResetPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ResetPasswordModal: React.FC<ResetPasswordModalProps> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== passwordConfirmation) {
      setError('Passwords do not match.');
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      const res = await api.resetPassword({
        token: token || 'simulated_token',
        email,
        password,
        password_confirmation: passwordConfirmation,
      });
      if (res.success) {
        setIsSuccess(true);
      }
    } catch (err: any) {
      setError(err.message || 'Password reset failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-gray-100 relative">
        <div className="p-6 bg-[#faf8f5] border-b border-gray-100 text-center relative">
          <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-black">
            <X className="w-5 h-5" />
          </button>
          <span className="font-serif-luxury text-3xl font-bold text-gray-900 block">Estele</span>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-semibold">Set New Password</p>
        </div>

        <div className="p-6 sm:p-8 space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">{error}</div>}

          {isSuccess ? (
            <div className="text-center py-6 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="font-serif-luxury text-lg font-bold text-gray-900">Password Reset Complete</h3>
              <p className="text-xs text-gray-500">You can now sign in with your new password.</p>
              <button
                onClick={onClose}
                className="w-full bg-[#cb6b88] text-white text-xs font-bold py-3 rounded-xl uppercase"
              >
                Go to Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleReset} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Account Email</label>
                <input
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Reset Token (from Email)</label>
                <input
                  type="text"
                  placeholder="Paste token from reset email"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-xl font-mono text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-xl"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#cb6b88] hover:bg-[#ad3d5f] text-white font-bold py-3.5 rounded-xl transition-all shadow-md uppercase tracking-wider"
              >
                {isLoading ? 'UPDATING...' : 'SET NEW PASSWORD'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
