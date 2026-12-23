import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Icon = ({ d, className = "w-[18px] h-[18px]" }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={d} /></svg>
);

const links = [
  { to: '/dashboard', icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z", label: 'Dashboard' },
  { to: '/bookings', icon: "M8 7V3m8 4V3M3 11h18M5 19h14a2 2 0 002-2v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7a2 2 0 002 2z", label: 'Bookings' },
  { to: '/conversations', icon: "M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z", label: 'Conversations' },
  { to: '/settings', icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z", label: 'Settings' },
];

export default function Sidebar() {
  const { client, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile top navbar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-[#070B14] border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <span className="text-slate-900 text-sm font-black">V</span>
          </div>
          <span className="font-bold text-white tracking-tight">Veloxa</span>
        </div>
        <button
          onClick={() => setOpen(!open)}
          className="p-2 rounded-xl text-white hover:bg-white/10 transition-all"
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile overlay */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50
        w-[264px] bg-[#070B14] text-white h-screen overflow-hidden
        flex flex-col transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>
        {/* Glow - Landing jaisa */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-64 h-64 bg-blue-600/20 blur-[80px] rounded-full" />
        </div>

        {/* Logo — desktop only */}
        <div className="hidden lg:block p-6 pb-5 relative">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white rounded-[10px] flex items-center justify-center shadow-lg shrink-0">
              <span className="text-slate-900 text-sm font-black">V</span>
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white tracking-tight leading-none">Veloxa</p>
              <p className="text-[12px] text-slate-400 truncate max-w-[140px] mt-1">
                {client?.business_name}
              </p>
            </div>
          </div>
        </div>

        {/* Mobile header inside sidebar */}
        <div className="lg:hidden p-5 pb-4 relative">
          <p className="font-bold text-white">{client?.business_name}</p>
          <p className="text-xs text-slate-400 mt-0.5 truncate">{client?.email}</p>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto relative">
          <p className="text-[10px] font-bold tracking-[0.18em] text-slate-500 px-3 pb-2">MENU</p>
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/dashboard'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3 py-2.5 rounded-full text-[14px] font-medium transition-all ${isActive
                  ? 'bg-white text-slate-900 shadow-lg'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon d={link.icon} />
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Plan + Logout */}
        <div className="p-4 relative">
          <div className="bg-white/[0.06] border border-white/10 rounded-[20px] p-4 mb-3 backdrop-blur">
            <div className="flex items-center justify-between">
              <p className="text-[12px] text-white font-semibold">
                Plan: {client?.plan?.toUpperCase()}
              </p>
              <span className="flex items-center gap-1.5 text-[11px] text-green-400 font-medium">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" /> Active
              </span>
            </div>
            <p className="text-[12px] text-slate-400 mt-1">
              {client?.plan === 'trial' ? '7 day free trial' : 'Active subscription'}
            </p>
            <a href="/#pricing" className="mt-3 block text-center text-[12px] font-semibold bg-white text-slate-900 py-2 rounded-full hover:bg-slate-100 transition-all">
              Upgrade Plan →
            </a>
          </div>

          {/* User row */}
          <div className="flex items-center gap-3 px-2 mb-2">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-violet-500 rounded-full flex items-center justify-center text-white text-[13px] font-bold shrink-0">
              {client?.business_name?.charAt(0)?.toUpperCase() || 'V'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-white truncate">{client?.business_name}</p>
              <p className="text-[11px] text-slate-400 truncate">{client?.email}</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-all cursor-pointer"
          >
            <Icon d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            Logout
          </button>
        </div>
      </div>
    </>
  );
}