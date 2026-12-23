import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Icon = ({ d, className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={d} /></svg>
);

export default function Settings() {
    const { client, login } = useAuth();
    const [form, setForm] = useState({
        widget_name: '',
        widget_color: '#2563eb',
        system_prompt: '',
    });
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [statsData, setStatsData] = useState(null);
    const [copiedKey, setCopiedKey] = useState(false);

    useEffect(() => {
        api.get('/dashboard/stats')
            .then(({ data }) => setStatsData(data.stats))
            .catch(console.error);
    }, []);

    useEffect(() => {
        if (client) {
            setForm({
                widget_name: client.widget_name || '',
                widget_color: client.widget_color || '#2563eb',
                system_prompt: client.system_prompt || '',
            });
        }
    }, [client]);

    const handleSave = async () => {
        setError('');
        setLoading(true);
        try {
            const { data } = await api.put('/auth/settings', form);
            const token = localStorage.getItem('Veloxa_token');
            login(token, { ...client, ...data.client });
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Kuch masla hua');
        } finally {
            setLoading(false);
        }
    };

    const copyKey = () => {
        if (!client?.api_key) return;
        navigator.clipboard.writeText(client.api_key);
        setCopiedKey(true);
        setTimeout(() => setCopiedKey(false), 2000);
    };

    return (
        <div className="p-4 lg:p-8 max-w-[720px] font-sans antialiased">
            <div className="mb-6">
                <h1 className="text-[26px] lg:text-[32px] font-bold tracking-tight text-slate-900 leading-tight">Settings</h1>
                <p className="text-slate-500 text-[14px] mt-1">Customize how your AI assistant looks and behaves on your website.</p>
            </div>

            {/* LIVE PREVIEW - Bot kaisa dikhega */}
            <div className="bg-[#070B14] text-white rounded-[24px] p-5 mb-5 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.35),transparent_60%)]" />
                <div className="relative flex items-center justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-bold tracking-[0.18em] text-slate-400 uppercase">Live Preview</p>
                        <p className="font-bold text-[16px] mt-1.5">{form.widget_name || 'Your Bot'} will look like this</p>
                        <p className="text-[12px] text-slate-400 mt-0.5">Visitors will see this on your website.</p>
                    </div>
                    <div className="shrink-0 text-right">
                        <div className="inline-flex items-center gap-2 bg-white rounded-2xl rounded-bl-md px-3.5 py-2.5 shadow-lg">
                            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: form.widget_color }} />
                            <span className="text-slate-900 text-[13px] font-medium">{form.widget_name || 'Veloxa AI'} — Online</span>
                        </div>
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white ml-auto mt-2 shadow-lg" style={{ backgroundColor: form.widget_color }}>
                            <Icon d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" className="w-4 h-4" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm p-5 lg:p-7 space-y-6">

                {/* Widget Name */}
                <div>
                    <label className="block text-[13px] font-semibold text-slate-900 mb-2">
                        Bot Name
                    </label>
                    <input
                        type="text"
                        value={form.widget_name}
                        onChange={e => setForm({ ...form, widget_name: e.target.value })}
                        placeholder="e.g. Demo Clinic Assistant"
                        className="w-full bg-slate-50 border border-slate-200 rounded-full px-4 py-3 text-[14px] outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                    />
                    <p className="text-[12px] text-slate-400 mt-1.5">This name shows on top of the chat widget on your website.</p>
                </div>

                {/* Widget Color */}
                <div>
                    <label className="block text-[13px] font-semibold text-slate-900 mb-2">
                        Bot Color
                    </label>
                    <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-full overflow-hidden border border-slate-200 shrink-0 shadow-sm">
                            <input
                                type="color"
                                value={form.widget_color}
                                onChange={e => setForm({ ...form, widget_color: e.target.value })}
                                className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
                            />
                            <div className="w-full h-full" style={{ backgroundColor: form.widget_color }} />
                        </div>
                        <div className="flex gap-2">
                            {['#2563eb', '#7c3aed', '#059669', '#ea580c', '#0f172a'].map(c => (
                                <button
                                    key={c}
                                    onClick={() => setForm({ ...form, widget_color: c })}
                                    className={`w-8 h-8 rounded-full border-2 transition-all cursor-pointer ${form.widget_color === c ? 'border-slate-900 scale-110' : 'border-transparent hover:scale-105'}`}
                                    style={{ backgroundColor: c }}
                                />
                            ))}
                        </div>
                        <span className="text-[13px] font-mono text-slate-500 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">{form.widget_color}</span>
                    </div>
                </div>

                {/* System Prompt */}
                <div>
                    <label className="block text-[13px] font-semibold text-slate-900 mb-2">
                        Bot Instructions
                    </label>

                    {/* Warning Banner */}
                    <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-3">
                        <div className="flex items-start gap-3">
                            <span className="w-8 h-8 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center shrink-0 font-bold text-[14px]">!</span>
                            <div>
                                <p className="text-[13px] font-bold text-amber-800 mb-1">
                                    Important — Please Read Before Editing
                                </p>
                                <p className="text-[12px] text-amber-700/80 leading-relaxed">
                                    The instructions already written here control your bot's booking, rescheduling,
                                    and cancellation system. <strong>Do not delete or replace them.</strong>
                                    <br /><br />
                                    <span className="text-green-700 font-semibold">✓ Correct way:</span> Add your business details <em>below</em> the existing text.<br />
                                    <span className="text-red-600 font-semibold">✗ Wrong way:</span> Deleting everything and writing from scratch.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* How to add info */}
                    <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-4 mb-3">
                        <p className="text-[12px] font-bold text-blue-700 mb-2">
                            How to add your business details:
                        </p>
                        <div className="bg-white rounded-xl px-3.5 py-3 font-mono text-[12px] text-slate-500 leading-relaxed border border-blue-100">
                            <span className="text-slate-300">{`--- existing instructions above ---`}</span>
                            <br /><br />
                            <span className="text-blue-600 font-semibold">--- MY BUSINESS INFO ---</span><br />
                            Business: My Clinic, Karachi<br />
                            Timings: Mon–Sat 10AM to 8PM, Sunday closed<br />
                            Services: Checkup Rs.500, X-ray Rs.1500<br />
                            Contact: 0300-1234567
                        </div>
                    </div>

                    <textarea
                        rows={10}
                        value={form.system_prompt}
                        onChange={e => setForm({ ...form, system_prompt: e.target.value })}
                        placeholder={`Your bot instructions will appear here...`}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-[13px] outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all resize-none font-mono leading-relaxed"
                    />

                    <p className="text-[12px] text-slate-400 mt-2">
                        Scroll up in the text box to see existing instructions, then add your details at the bottom.
                    </p>
                </div>

                {/* Plan info */}
                <div className="bg-slate-900 text-white rounded-2xl p-5 flex items-center justify-between gap-4">
                    <div>
                        <p className="text-[13px] text-slate-400">Current Plan</p>
                        <p className="font-bold text-[16px] mt-0.5">{client?.plan?.toUpperCase()}</p>
                        <p className="text-[12px] text-slate-400 mt-1">
                            Messages: {statsData?.messages_used || 0} / {statsData?.messages_limit || 100} used
                        </p>
                    </div>
                    <a href="/#pricing" className="shrink-0 text-[12px] font-semibold bg-white text-slate-900 px-4 py-2.5 rounded-full hover:bg-slate-100 transition-all">Upgrade →</a>
                </div>

                {/* API Key */}
                <div>
                    <label className="block text-[13px] font-semibold text-slate-900 mb-2">
                        Your API Key
                    </label>
                    <div className="flex gap-2">
                        <div className="flex-1 bg-slate-50 border border-slate-100 rounded-full px-4 py-3 text-[12px] font-mono text-slate-500 break-all truncate">
                            {client?.api_key}
                        </div>
                        <button onClick={copyKey} className="shrink-0 bg-slate-900 text-white text-[12px] font-semibold px-4 py-3 rounded-full hover:bg-black transition-all cursor-pointer">
                            {copiedKey ? '✓ Copied' : 'Copy'}
                        </button>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1.5">Keep this key private. Do not share it publicly.</p>
                </div>

                {error && (
                    <p className="text-red-600 text-[13px] bg-red-50 border border-red-100 px-4 py-3 rounded-2xl">
                        {error}
                    </p>
                )}

                {/* Save Button */}
                <button
                    onClick={handleSave}
                    disabled={loading}
                    className={`w-full py-3.5 rounded-full font-semibold text-[14px] transition-all disabled:opacity-50 cursor-pointer shadow-lg ${saved ? 'bg-green-600 text-white' : 'bg-slate-900 text-white hover:bg-black hover:scale-[1.01] active:scale-[0.99]'}`}
                >
                    {loading ? 'Saving...' : saved ? '✓ Saved!' : 'Save Settings →'}
                </button>
                {saved && <p className="text-center text-[12px] text-green-600 font-medium -mt-3">Settings saved successfully!</p>}
            </div>
        </div>
    );
}