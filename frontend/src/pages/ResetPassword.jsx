import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';

const Icon = ({ d, className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={d} /></svg>
);

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (password !== confirm) {
      setError('Passwords match nahi kar rahe');
      return;
    }
    if (password.length < 6) {
      setError('Password kam se kam 6 characters ka hona chahiye');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await api.post('/auth/reset-password', { token, password });
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Kuch masla hua');
    } finally {
      setLoading(false);
    }
  };

  // Password strength - sirf UI ke liye, logic same hai
  const getStrength = () => {
    if (password.length === 0) return { label: '', width: '0%', color: 'bg-slate-200' };
    if (password.length < 6) return { label: 'Too short', width: '33%', color: 'bg-red-500' };
    if (password.length < 10) return { label: 'Good', width: '66%', color: 'bg-amber-500' };
    return { label: 'Strong', width: '100%', color: 'bg-green-500' };
  };
  const strength = getStrength();
  const isMatch = confirm.length > 0 && password === confirm;

  if (!token) {
    return (
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center p-4 font-sans antialiased">
        <div className="bg-white rounded-[28px] shadow-2xl w-full max-w-[400px] p-8 text-center animate-[slideUp_0.5s_ease_both]">
          <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-red-600 text-[22px] font-bold">!</span>
          </div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-900">Invalid reset link</h1>
          <p className="text-slate-500 text-[13px] mt-1.5 leading-relaxed">This link is expired or invalid.<br />Please request a new one.</p>
          <button
            onClick={() => navigate('/login')}
            className="w-full bg-slate-900 text-white py-3.5 rounded-full font-semibold text-[14px] hover:bg-black transition-all cursor-pointer mt-6"
          >
            Back to Login →
          </button>
          <button onClick={() => navigate('/forgot-password')} className="text-[12px] font-medium text-blue-600 hover:underline mt-3 cursor-pointer">
            Request a new reset link
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070B14] text-white flex items-center justify-center p-4 lg:p-6 relative overflow-hidden font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Background - Same as Login / Forgot */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-blue-600/25 blur-[120px] rounded-full" />
        <div className="absolute top-[60%] -left-40 w-[400px] h-[400px] bg-purple-600/20 blur-[100px] rounded-full" />
        <div className="absolute inset-0 opacity-[0.15]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)', backgroundSize: '56px 56px', maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)' }} />
      </div>

      <div className="relative bg-white text-slate-900 rounded-[28px] shadow-2xl w-full max-w-[440px] p-6 sm:p-8 animate-[slideUp_0.5s_cubic-bezier(0.22,1,0.36,1)_both]">

        <button
          onClick={() => navigate('/login')}
          className="text-[13px] font-medium text-slate-400 hover:text-blue-600 mb-6 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          ← Back to Login
        </button>

        {done ? (
          <div className="text-center animate-[slideUp_0.4s_ease_both]">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-green-600 text-[26px] font-bold">✓</span>
            </div>
            <h1 className="text-[22px] font-bold tracking-tight">Password reset successfully!</h1>
            <p className="text-slate-500 text-[14px] mt-2 leading-relaxed">
              Your password has been updated.<br />You can now login with your new password.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-slate-900 text-white py-3.5 rounded-full font-semibold text-[14px] hover:bg-black transition-all cursor-pointer shadow-lg mt-6"
            >
              Login Now →
            </button>
          </div>
        ) : (
          <>
            <div className="text-center mb-7">
              <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Icon d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-[24px] font-bold tracking-tight">Reset Password</h1>
              <p className="text-slate-500 text-[14px] mt-1.5">Set your new password</p>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="text-[12px] font-semibold text-slate-700 block mb-1.5">New password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Naya password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-full px-4 py-3 pr-16 text-[14px] outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[12px] font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {/* Strength bar - UI only */}
                {password.length > 0 && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-300 ${strength.color}`} style={{ width: strength.width }} />
                    </div>
                    <span className="text-[11px] font-medium text-slate-500">{strength.label}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="text-[12px] font-semibold text-slate-700 block mb-1.5">Confirm password</label>
                <input
                  type="password"
                  placeholder="Password confirm karein"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  className={`w-full bg-slate-50 border rounded-full px-4 py-3 text-[14px] outline-none focus:bg-white focus:ring-4 transition-all placeholder:text-slate-400 ${confirm.length > 0 && !isMatch ? 'border-red-300 focus:border-red-400 focus:ring-red-500/10' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/10'}`}
                />
                {confirm.length > 0 && (
                  <p className={`text-[12px] mt-1.5 font-medium ${isMatch ? 'text-green-600' : 'text-red-500'}`}>
                    {isMatch ? '✓ Passwords match' : 'Passwords match nahi kar rahe'}
                  </p>
                )}
              </div>

              {error && (
                <p className="text-red-600 text-[13px] bg-red-50 border border-red-100 px-4 py-2.5 rounded-2xl">
                  {error}
                </p>
              )}

              <button
                onClick={handleSubmit}
                disabled={loading || !password || !confirm}
                className="w-full bg-slate-900 text-white py-3.5 rounded-full font-semibold text-[14px] hover:bg-black hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:scale-100 cursor-pointer shadow-lg"
              >
                {loading ? 'Resetting...' : 'Reset Password →'}
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes slideUp { from { opacity:0; transform: translateY(20px) scale(0.98);} to { opacity:1; transform: translateY(0) scale(1);} }
      `}</style>
    </div>
  );
}