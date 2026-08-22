import React, { useState } from 'react';
import { Lock, ShieldCheck, ArrowLeft, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AdminLoginGateProps {
  onBackToStore: () => void;
}

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({ onBackToStore }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@estele.co');
  const [password, setPassword] = useState('Admin@12345');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Invalid administrator credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#141313] text-white flex flex-col justify-between p-4 sm:p-6">
      {/* Top Header */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between py-2">
        <button
          onClick={onBackToStore}
          className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-white transition-colors cursor-pointer bg-white/5 hover:bg-white/10 px-3.5 py-2 rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Customer Store</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="font-serif-luxury text-lg font-bold tracking-wider text-[#d4af37]">ESTELE</span>
          <span className="bg-[#cb6b88] text-white text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
            ADMIN GATE
          </span>
        </div>
      </div>

      {/* Main Lock Card */}
      <div className="max-w-md w-full mx-auto bg-[#1e1c1c] p-6 sm:p-8 rounded-3xl border border-[#333] shadow-2xl space-y-6 my-auto">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#cb6b88]/20 text-[#cb6b88] flex items-center justify-center mx-auto mb-3 shadow-inner">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="font-serif-luxury text-2xl font-bold text-white">
            Executive Command Center
          </h2>
          <p className="text-xs text-gray-400 max-w-xs mx-auto">
            Restricted access portal. Please authenticate with verified administrator credentials to proceed.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/60 border border-red-800/60 text-red-300 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAdminLogin} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-gray-300 mb-1">Administrator Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2.5 bg-[#292626] border border-[#3d3939] rounded-xl text-white focus:outline-none focus:border-[#cb6b88]"
            />
          </div>

          <div>
            <label className="block font-semibold text-gray-300 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2.5 bg-[#292626] border border-[#3d3939] rounded-xl text-white focus:outline-none focus:border-[#cb6b88]"
            />
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-[11px] text-gray-400 space-y-1">
            <p className="font-semibold text-gray-300 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Default Admin Credentials:
            </p>
            <p className="font-mono text-gray-300">admin@estele.co / Admin@12345</p>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#cb6b88] hover:bg-[#ad3d5f] text-white font-bold text-xs py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
          >
            <span>{isLoading ? 'AUTHENTICATING...' : 'UNLOCK COMMAND CENTER'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Footer info */}
      <div className="text-center text-xs text-gray-500 py-2">
        <p>© 2026 Estele Fashion Jewellery Admin OS. 256-bit Encrypted Session.</p>
      </div>
    </div>
  );
};
