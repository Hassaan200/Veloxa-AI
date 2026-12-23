import { useState, useEffect } from 'react';
import api from '../api/axios';

const Icon = ({ d, className = "w-4 h-4" }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={d} /></svg>
);

const statusStyles = {
  confirmed: 'bg-green-50 text-green-700 border-green-100',
  pending: 'bg-amber-50 text-amber-700 border-amber-100',
  cancelled: 'bg-red-50 text-red-700 border-red-100',
  rescheduled: 'bg-blue-50 text-blue-700 border-blue-100',
};

const statusDot = {
  confirmed: 'bg-green-500',
  pending: 'bg-amber-500',
  cancelled: 'bg-red-500',
  rescheduled: 'bg-blue-500',
};

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const url = filter
        ? `/dashboard/bookings?status=${filter}`
        : '/dashboard/bookings';
      const { data } = await api.get(url);
      setBookings(data.bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // useEffect update karo — interval add karo
  useEffect(() => {
    fetchBookings();

    // Har 20 seconds mein auto refresh
    const interval = setInterval(() => {
      fetchBookings();
    }, 20000);

    return () => clearInterval(interval);
  }, [filter]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/dashboard/bookings/${id}/status`, { status });
      fetchBookings();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-4 lg:p-8 font-sans antialiased">

      {/* Header */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[26px] lg:text-[32px] font-bold tracking-tight text-slate-900 leading-tight">Bookings</h1>
            <span className="inline-flex items-center gap-1.5 bg-green-50 border border-green-100 text-green-700 text-[11px] font-semibold px-3 py-1 rounded-full">
              <span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span></span>
              Live
            </span>
          </div>
          <p className="text-slate-500 text-[14px] mt-1">{loading ? 'Loading bookings...' : `${bookings.length} booking${bookings.length !== 1 ? 's' : ''} found`}{filter ? ` · Filter: ${filter}` : ''}</p>
        </div>
        <div className="relative shrink-0">
          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="appearance-none bg-white border border-slate-200 rounded-full pl-4 pr-9 py-2.5 text-[13px] font-medium outline-none cursor-pointer hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
          >
            <option value="">All bookings</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="rescheduled">Rescheduled</option>
          </select>
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-[24px] p-5 animate-pulse h-[132px] border border-slate-100" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-[24px] py-16 px-6 text-center">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Icon d="M8 7V3m8 4V3M3 11h18M5 19h14a2 2 0 002-2v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7a2 2 0 002 2z" className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900">No bookings yet</h3>
          <p className="text-[13px] text-slate-400 mt-1 max-w-[280px] mx-auto leading-relaxed">When your AI assistant books an appointment, it will appear here instantly.</p>
          <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-[11px] font-semibold px-3 py-1.5 rounded-full mt-4">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> Listening for new bookings...
          </span>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map(b => (
            <div key={b.id} className="bg-white rounded-[24px] p-5 lg:p-6 border border-slate-100 shadow-sm hover:border-slate-200 hover:shadow-[0_16px_40px_-20px_rgba(0,0,0,0.12)] hover:-translate-y-[1px] transition-all duration-300">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap mb-2.5">
                    {/* Avatar */}
                    <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-violet-500 rounded-full flex items-center justify-center text-white text-[13px] font-bold shrink-0">
                      {(b.customer_name || 'U')?.charAt(0)?.toUpperCase()}
                    </div>
                    <h3 className="font-bold text-slate-900 text-[16px] truncate">
                      {b.customer_name || 'Unknown'}
                    </h3>
                    <span className={`inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full font-semibold border ${statusStyles[b.status] || 'bg-slate-50 text-slate-600 border-slate-100'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusDot[b.status] || 'bg-slate-400'}`} />
                      {b.status?.charAt(0)?.toUpperCase() + b.status?.slice(1)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-slate-500 ml-[46px]">
                    {(b.booking_date || b.booking_time) && (
                      <span className="inline-flex items-center gap-1.5">
                        <Icon d="M8 7V3m8 4V3M3 11h18M5 19h14a2 2 0 002-2v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7a2 2 0 002 2z" className="w-3.5 h-3.5 text-slate-400" />
                        {b.booking_date && `${b.booking_date}`}
                        {b.booking_date && b.booking_time && ' · '}
                        {b.booking_time && `${b.booking_time}`}
                      </span>
                    )}
                    {b.customer_phone && (
                      <a href={`tel:${b.customer_phone}`} className="inline-flex items-center gap-1.5 hover:text-blue-600 transition-colors">
                        <Icon d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" className="w-3.5 h-3.5 text-slate-400" />
                        {b.customer_phone}
                      </a>
                    )}
                  </div>

                  {b.notes && (
                    <div className="mt-3.5 ml-[46px] bg-slate-50 border border-slate-100 rounded-2xl p-3.5">
                      <p className="text-[11px] font-bold tracking-wide text-slate-400 uppercase mb-1">Details</p>
                      <p className="text-[13px] text-slate-600 leading-relaxed whitespace-pre-wrap">{b.notes}</p>
                    </div>
                  )}

                  <p className="text-[11px] text-slate-300 mt-3 ml-[46px]">
                    Created {new Date(b.created_at).toLocaleString()}
                  </p>
                </div>

                {/* Action buttons */}
                <div className="flex flex-col gap-2 shrink-0">
                  {b.status !== 'confirmed' && (
                    <button
                      onClick={() => updateStatus(b.id, 'confirmed')}
                      className="text-[12px] font-semibold bg-slate-900 text-white px-4 py-2 rounded-full hover:bg-black hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                    >
                      ✓ Confirm
                    </button>
                  )}
                  {b.status !== 'cancelled' && (
                    <button
                      onClick={() => updateStatus(b.id, 'cancelled')}
                      className="text-[12px] font-semibold bg-white text-red-600 border border-red-100 px-4 py-2 rounded-full hover:bg-red-50 transition-all whitespace-nowrap cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}