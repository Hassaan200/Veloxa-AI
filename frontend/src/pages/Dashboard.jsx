import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Icon = ({ d, className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={d} /></svg>
);

const StatCard = ({ iconPath, label, value, highlight }) => (
  <div className={`bg-white rounded-[24px] p-5 lg:p-6 border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-20px_rgba(0,0,0,0.15)] ${highlight ? 'border-green-300 shadow-[0_0_0_4px_rgba(34,197,94,0.1)]' : 'border-slate-100 shadow-sm'}`}>
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${highlight ? 'bg-green-100 text-green-600' : 'bg-slate-900 text-white'}`}>
      <Icon d={iconPath} />
    </div>
    <p className="text-[28px] leading-none font-bold tracking-tight text-slate-900">{value}</p>
    <p className="text-[12px] font-medium text-slate-400 mt-2">{label}</p>
  </div>
);

export default function Dashboard() {
  const { client, login } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [newBooking, setNewBooking] = useState(false);

  const backendUrl = import.meta.env.VITE_API_URL?.replace('/api', '');

  const fetchStats = useCallback(async (isInitial = false) => {
    try {
      const { data } = await api.get('/dashboard/stats');

      // New booking check karo
      if (stats && data.stats.today_bookings > stats.today_bookings) {
        setNewBooking(true);
        setTimeout(() => setNewBooking(false), 3000);
      }

      setStats(data.stats);
      setLastUpdated(new Date());
      if (isInitial) setLoading(false);
    } catch (err) {
      console.error(err);
      if (isInitial) setLoading(false);
    }
  }, [stats]);

  // Fresh profile load
  const fetchProfile = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/profile');
      const token = localStorage.getItem('Veloxa_token');
      login(token, data.client);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchStats(true);
    fetchProfile();

    // Har 30 second mein auto refresh
    const interval = setInterval(() => {
      fetchStats(false);
    }, 20000);

    return () => clearInterval(interval);
  }, []);

  const scriptTag = `<script src="${backendUrl}/widget.js?key=${client?.api_key}" data-api-key="${client?.api_key}"></script>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(scriptTag);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 lg:p-8 mt-5 font-sans antialiased">

      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-green-50 border border-green-100 text-green-700 text-[11px] font-semibold px-3 py-1 rounded-full mb-3">
            <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span></span>
            AI Assistant is Live
          </div>
          <h1 className="text-[26px] lg:text-[32px] font-bold tracking-tight text-slate-900 leading-tight">
            Welcome back, {client?.business_name?.split(' ')[0] || ''}!
          </h1>
          <p className="text-slate-500 text-[14px] mt-1">{client?.business_name} · Here's what's happening today.</p>
        </div>
        {lastUpdated && (
          <p className="text-[12px] text-slate-400 mt-1 whitespace-nowrap hidden sm:block">
            Updated: {lastUpdated.toLocaleTimeString()}
          </p>
        )}
      </div>

      {/* New booking notification */}
      {newBooking && (
        <div className="bg-green-600 text-white rounded-[20px] p-4 mb-5 flex items-center gap-3 shadow-[0_15px_30px_-10px_rgba(22,163,74,0.4)] animate-[slideUp_0.3s_ease_both]">
          <span className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center shrink-0 text-lg">✓</span>
          <div>
            <p className="font-semibold text-[14px]">New booking received!</p>
            <p className="text-green-100 text-[12px]">Your AI just booked a new appointment.</p>
          </div>
        </div>
      )}

      {/* Plan warnings */}
      {!loading && stats?.days_left !== null && stats?.days_left !== undefined && (
        <>
          {stats.days_left <= 0 && (
            <div className="bg-red-50 border border-red-100 rounded-[20px] p-5 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-red-700 font-bold text-[14px]">Your plan has expired!</p>
                <p className="text-red-500/80 text-[13px] mt-0.5">Your AI assistant is inactive. Please renew your plan.</p>
              </div>
              <a href="/#pricing" className="inline-flex items-center justify-center text-[13px] font-semibold bg-red-600 text-white px-5 py-2.5 rounded-full hover:bg-red-700 transition-all shrink-0">
                Renew Now →
              </a>
            </div>
          )}
          {stats.days_left > 0 && stats.days_left <= 5 && (
            <div className="bg-amber-50 border border-amber-100 rounded-[20px] p-5 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-amber-800 font-bold text-[14px]">Your {stats.plan} plan expires in {stats.days_left} day(s)!</p>
                <p className="text-amber-600/80 text-[13px] mt-0.5">Renew now to keep your AI assistant running.</p>
              </div>
              <a href="/#pricing" className="inline-flex items-center justify-center text-[13px] font-semibold bg-slate-900 text-white px-5 py-2.5 rounded-full hover:bg-black transition-all shrink-0">
                Upgrade Plan →
              </a>
            </div>
          )}
        </>
      )}

      {/* Stats grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-[24px] p-5 animate-pulse h-[128px] border border-slate-100" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6">
          <StatCard
            iconPath="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"
            label="Total Conversations"
            value={stats?.total_conversations || 0}
          />
          <StatCard
            iconPath="M8 7V3m8 4V3M3 11h18M5 19h14a2 2 0 002-2v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7a2 2 0 002 2z"
            label="Total Bookings"
            value={stats?.total_bookings || 0}
          />
          <StatCard
            iconPath="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
            label="Today's Bookings"
            value={stats?.today_bookings || 0}
            highlight={newBooking}
          />
          <StatCard
            iconPath="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            label="Messages Used"
            value={
              stats?.is_unlimited
                ? `${stats?.messages_used || 0} / ∞`
                : `${stats?.messages_used || 0} / ${stats?.messages_limit || 100}`
            }
          />
        </div>
      )}

      {/* Plan info bar - Dark VIP like Landing */}
      {!loading && (
        <div className="bg-[#070B14] text-white rounded-[24px] p-5 lg:p-6 mb-6 flex items-center justify-between relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.35),transparent_60%)]" />
          <div className="relative">
            <p className="text-[13px] text-slate-400">Current Plan</p>
            <p className="text-[20px] font-bold tracking-tight mt-0.5">
              {stats?.plan?.toUpperCase()} <span className="text-[13px] font-medium text-slate-400">{stats?.days_left > 0 ? `· ${stats.days_left} days remaining` : ''}</span>
            </p>
            {/* Progress bar for messages */}
            {!stats?.is_unlimited && stats?.messages_limit && (
              <div className="mt-3 flex items-center gap-3">
                <div className="w-40 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full transition-all" style={{ width: `${Math.min(100, ((stats?.messages_used || 0) / stats.messages_limit) * 100)}%` }} />
                </div>
                <span className="text-[11px] text-slate-400">{Math.round(((stats?.messages_used || 0) / stats.messages_limit) * 100)}% used</span>
              </div>
            )}
          </div>
          <div className="relative text-right hidden sm:block">
            <p className="text-[12px] text-slate-400">Auto-refreshing</p>
            <div className="flex items-center gap-2 justify-end mt-1.5">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-[12px] text-green-400 font-medium">Live</span>
            </div>
          </div>
        </div>
      )}

      {/* Widget Code */}
      <div className="bg-white rounded-[24px] p-5 lg:p-6 border border-slate-100 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900 text-[16px] flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center"><Icon d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" className="w-4 h-4" /></span>
              Embed on your website
            </h2>
            <p className="text-[13px] text-slate-400 mt-2">
              Copy this code and paste before closing <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 text-[12px]">&lt;/body&gt;</code> tag
            </p>
          </div>
          <span className="hidden sm:inline-flex text-[11px] font-semibold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">1-Line Install</span>
        </div>
        <div className="bg-[#0A0F1E] rounded-2xl p-4 overflow-x-auto my-4 border border-slate-800">
          <code className="text-emerald-400 text-[12px] leading-relaxed whitespace-nowrap font-mono">
            {scriptTag}
          </code>
        </div>
        <button
          onClick={handleCopy}
          className={`w-full sm:w-auto text-[13px] font-semibold px-6 py-3 rounded-full transition-all cursor-pointer ${copied ? 'bg-green-600 text-white' : 'bg-slate-900 text-white hover:bg-black'}`}
        >
          {copied ? '✓ Copied to clipboard!' : 'Copy Code'}
        </button>
      </div>

      <style>{`
        @keyframes slideUp { from { opacity:0; transform: translateY(12px);} to { opacity:1; transform: translateY(0);} }
      `}</style>
    </div>
  );
}