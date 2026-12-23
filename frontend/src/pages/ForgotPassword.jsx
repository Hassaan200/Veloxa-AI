import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const Icon = ({ d, className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={d} /></svg>
);

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!email) return;
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-white flex items-center justify-center p-4 lg:p-6 relative overflow-hidden font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Background - Same as Login / Landing */}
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

        {!sent ? (
          <>
            <div className="text-center mb-7">
              <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Icon d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-[24px] font-bold tracking-tight">Forgot Password?</h1>
              <p className="text-slate-500 text-[14px] mt-1.5 leading-relaxed">
                Enter your registered email —<br />we will send you a reset link.
              </p>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="text-[12px] font-semibold text-slate-700 block mb-1.5">Email address</label>
                <input
                  type="email"
                  placeholder="you@business.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  className="w-full bg-slate-50 border border-slate-200 rounded-full px-4 py-3 text-[14px] outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                />
              </div>

              {error && (
                <p className="text-red-600 text-[13px] bg-red-50 border border-red-100 px-4 py-2.5 rounded-2xl">
                  {error}
                </p>
              )}

              <button
                onClick={handleSubmit}
                disabled={loading || !email}
                className="w-full bg-slate-900 text-white py-3.5 rounded-full font-semibold text-[14px] hover:bg-black hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:scale-100 cursor-pointer shadow-lg"
              >
                {loading ? 'Sending...' : 'Send Reset Link →'}
              </button>

              <p className="text-center text-[12px] text-slate-400 pt-1">
                Remember your password? <button onClick={() => navigate('/login')} className="text-blue-600 font-semibold hover:underline cursor-pointer">Login here</button>
              </p>
            </div>
          </>
        ) : (
          <div className="text-center animate-[slideUp_0.4s_ease_both]">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" className="w-7 h-7 text-green-600" />
            </div>
            <h1 className="text-[22px] font-bold tracking-tight">Check your email</h1>
            <p className="text-slate-500 text-[14px] mt-2 leading-relaxed">
              Reset link sent successfully to<br />
              <span className="font-semibold text-slate-900">{email}</span>
            </p>
            <div className="bg-green-50 border border-green-100 rounded-2xl p-3.5 mt-5 text-left">
              <p className="text-[12px] text-green-700 leading-relaxed">
                <span className="font-semibold">Didn't get it?</span> Check your spam folder, or wait a minute and try again. Link expires in 1 hour.
              </p>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-slate-900 text-white py-3.5 rounded-full font-semibold text-[14px] hover:bg-black transition-all cursor-pointer shadow-lg mt-6"
            >
              Back to Login →
            </button>
            <button
              onClick={() => setSent(false)}
              className="text-[12px] font-medium text-slate-400 hover:text-slate-700 mt-3 cursor-pointer"
            >
              Try a different email
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideUp { from { opacity:0; transform: translateY(20px) scale(0.98);} to { opacity:1; transform: translateY(0) scale(1);} }
      `}</style>
    </div>
  );
}