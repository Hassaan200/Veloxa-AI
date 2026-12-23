import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    business_name: '',
    email: '',
    password: '',
    business_type: 'clinic',
  });

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email)) {
      return setError('Please enter a valid email address');
    }

    // Password validation
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }
    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister ? form : {
        email: form.email,
        password: form.password
      };
      const { data } = await api.post(endpoint, payload);
      login(data.token, data.client);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Network Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-white flex items-center justify-center p-4 lg:p-6 relative overflow-hidden font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Background - Same as Landing Hero */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-blue-600/25 blur-[120px] rounded-full" />
        <div className="absolute top-[60%] -left-40 w-[400px] h-[400px] bg-purple-600/20 blur-[100px] rounded-full" />
        <div className="absolute inset-0 opacity-[0.15]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)', backgroundSize: '56px 56px', maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)' }} />
      </div>

      <div className="relative w-full max-w-[960px] bg-white text-slate-900 rounded-[28px] overflow-hidden shadow-2xl grid lg:grid-cols-[1fr_1.05fr] min-h-[620px] animate-[slideUp_0.5s_cubic-bezier(0.22,1,0.36,1)_both]">

        {/* LEFT - Branding Panel (Desktop only) */}
        <div className="hidden lg:flex flex-col justify-between bg-slate-900 text-white p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(37,99,235,0.4),transparent_60%)]" />
          <div className="relative">
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-9 h-9 bg-white rounded-[10px] flex items-center justify-center shadow-lg"><span className="text-slate-900 font-black tracking-tighter">V</span></div>
              <span className="text-[19px] font-bold tracking-tight">Veloxa</span>
            </div>

            <h2 className="text-[32px] leading-[1.15] font-bold tracking-[-0.02em] mt-12">
              Never miss<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">another customer.</span>
            </h2>
            <p className="text-slate-400 text-[14px] leading-relaxed mt-4 max-w-[280px]">
              Your AI employee replies in under 2 seconds, books appointments and captures leads — while you sleep.
            </p>

            {/* Mini Auto Chat Preview */}
            <div className="mt-8 space-y-2.5">
              <div className="bg-white/10 border border-white/10 rounded-2xl rounded-bl-md px-4 py-2.5 text-[13px] w-fit max-w-[260px]">Hi! How can I help you today?</div>
              <div className="bg-blue-600 rounded-2xl rounded-br-md px-4 py-2.5 text-[13px] w-fit ml-auto">Book an appointment</div>
              <div className="bg-white/10 border border-white/10 rounded-2xl rounded-bl-md px-4 py-2.5 text-[13px] w-fit max-w-[260px]">Done ✅ Tomorrow, 5 PM. Confirmation sent!</div>
            </div>
          </div>

          <div className="relative flex items-center gap-6 text-[12px] text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-green-400 rounded-full" /> 24/7 Online</span>
            <span>Setup in 60s</span>
            <span>No credit card</span>
          </div>
        </div>

        {/* RIGHT - Form */}
        <div className="p-6 sm:p-9 flex flex-col justify-center">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center"><span className="text-white font-black text-sm">V</span></div>
            <span className="font-bold text-[18px] tracking-tight">Veloxa</span>
          </div>

          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-[13px] font-medium text-slate-400 hover:text-blue-600 mb-6 transition-colors cursor-pointer w-fit"
          >
            ← Back to Home
          </button>

          <h1 className="text-[26px] font-bold tracking-tight leading-tight">{isRegister ? 'Create your account' : 'Welcome back'}</h1>
          <p className="text-slate-500 text-[14px] mt-1.5 mb-6">{isRegister ? 'Start your 7-day free trial. No credit card required.' : 'Login to manage your AI assistant.'}</p>

          {/* Tabs */}
          <div className="flex bg-slate-100 rounded-full p-1 mb-6">
            <button
              onClick={() => { setIsRegister(false); setError(''); }}
              className={`flex-1 py-2.5 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${!isRegister ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Login
            </button>
            <button
              onClick={() => { setIsRegister(true); setError(''); }}
              className={`flex-1 py-2.5 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${isRegister ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Register
            </button>
          </div>

          <div className="space-y-3.5">
            {isRegister && (
              <>
                <div>
                  <label className="text-[12px] font-semibold text-slate-700 block mb-1.5">Business name</label>
                  <input
                    type="text"
                    placeholder="e.g. Demo Clinic"
                    value={form.business_name}
                    onChange={e => setForm({ ...form, business_name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-full px-4 py-3 text-[14px] outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-slate-700 block mb-1.5">Business type</label>
                  <select
                    value={form.business_type}
                    onChange={e => setForm({ ...form, business_type: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-full px-4 py-3 text-[14px] outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all cursor-pointer"
                  >
                    <option value="clinic">Clinic / Hospital</option>
                    <option value="restaurant">Restaurant</option>
                    <option value="salon">Salon / Beauty</option>
                    <option value="general">General Business</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="text-[12px] font-semibold text-slate-700 block mb-1.5">Email address</label>
              <input
                type="email"
                placeholder="you@business.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-full px-4 py-3 text-[14px] outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
              />
            </div>

            <div>
              <label className="text-[12px] font-semibold text-slate-700 block mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      handleSubmit(e);
                    }
                  }}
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
            </div>

            {!isRegister && (
              <div className="text-right">
                <button
                  onClick={() => navigate('/forgot-password')}
                  className="text-[12px] font-medium text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <p className="text-red-600 text-[13px] bg-red-50 border border-red-100 px-4 py-2.5 rounded-2xl">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-slate-900 text-white py-3.5 rounded-full font-semibold text-[14px] hover:bg-black hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:scale-100 cursor-pointer shadow-lg"
            >
              {loading ? 'Please wait...' : isRegister ? 'Create Account →' : 'Login →'}
            </button>

            <p className="text-center text-[12px] text-slate-400 pt-1">
              {isRegister ? 'By creating an account, you agree to our Terms.' : 'New here? Click Register above to start free.'}
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideUp { from { opacity:0; transform: translateY(20px) scale(0.98);} to { opacity:1; transform: translateY(0) scale(1);} }
      `}</style>
    </div>
  );
}