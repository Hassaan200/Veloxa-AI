import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

// --- Premium Icons (Emoji ki jagah) ---
const Icon = ({ d, className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={d} /></svg>
);

const useInView = () => {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } }, { threshold: 0.15 });
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, []);
    return [ref, inView];
};

const Reveal = ({ children, delay = 0, className = '' }) => {
    const [ref, inView] = useInView();
    return (
        <div ref={ref} className={className} style={{
            opacity: inView ? 1 : 0,
            transform: inView ? 'translateY(0) scale(1)' : 'translateY(28px) scale(0.98)',
            filter: inView ? 'blur(0)' : 'blur(6px)',
            transition: `all 0.9s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s`,
            willChange: 'transform, opacity'
        }}>{children}</div>
    );
};

export default function Landing() {
    const navigate = useNavigate();
    const { client } = useAuth();
    const [demoOpen, setDemoOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenu, setMobileMenu] = useState(false);
    const [messages, setMessages] = useState([{ role: 'bot', text: "Hi! I'm Veloxa for Demo Clinic. How can I help?" }]);
    const [input, setInput] = useState('');
    const [typing, setTyping] = useState(false);
    const [autoChat, setAutoChat] = useState([
        { role: 'bot', text: 'Hi! How can I help you today?' },
    ]);
    const messagesEndRef = useRef(null);

        // Auto-playing hero chat - FIXED
    useEffect(() => {
        const script = [
            { role: 'user', text: 'Book an appointment for tomorrow' },
            { role: 'bot', text: 'Sure! What is your name?' },
            { role: 'user', text: 'Ahmed Khan, 5 PM please' },
            { role: 'bot', text: 'Done ✅ Booked for tomorrow, 5 PM. Confirmation sent!' },
        ];

        const firstMsg = { role: 'bot', text: 'Hi! How can I help you today?' };
        let i = 0;
        let timeoutId;

        const run = () => {
            if (i < script.length) {
                const nextMsg = script[i];
                if (nextMsg) {
                    setAutoChat(prev => [...prev, nextMsg]);
                }
                i++;
                timeoutId = setTimeout(run, 1800);
            } else {
                timeoutId = setTimeout(() => {
                    setAutoChat([firstMsg]);
                    i = 0;
                    timeoutId = setTimeout(run, 1200);
                }, 4000);
            }
        };

        timeoutId = setTimeout(run, 1200);
        return () => clearTimeout(timeoutId);
    }, []);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, typing]);

    const demoReplies = {
        'appointment': 'Sure! I can book that for you. Could you please share your name?',
        'book': 'Great! Let me help you book. What is your name?',
        'timing': 'We are open Monday–Saturday, 9 AM – 7 PM. Closed on Sundays.',
        'hours': 'Our working hours are Monday–Saturday, 9 AM – 7 PM.',
        'price': 'Consultation: $50 | Follow-up: $30 | Full checkup: $120',
        'cost': 'Consultation: $50 | Follow-up: $30 | Full checkup: $120',
        'hello': 'Hello! How can I assist you today?',
        'hi': 'Hi there! What can I help you with?',
        'location': 'We are located at 123 Main Street, Downtown. Easy parking available!',
        'default': 'Great question! I can help with appointments, pricing, timings, and more.'
    };
    const getDemoReply = (msg) => {
        const lower = msg.toLowerCase();
        for (const k of Object.keys(demoReplies)) if (lower.includes(k)) return demoReplies[k];
        return demoReplies['default'];
    };
    const sendDemo = (preset) => {
        const val = preset || input.trim();
        if (!val) return;
        setMessages(p => [...p, { role: 'user', text: val }]);
        setInput(''); setTyping(true);
        setTimeout(() => { setTyping(false); setMessages(p => [...p, { role: 'bot', text: getDemoReply(val) }]); }, 900);
    };

    const checkoutUrls = {
        Starter: 'https://veloxa-ai.lemonsqueezy.com/checkout/buy/1fd7f351-ca16-4e96-acfd-0e5b0a13b2a2',
        Business: 'https://veloxa-ai.lemonsqueezy.com/checkout/buy/1c9400f4-658d-4682-8d0c-783a8cad6052',
    };
    const handlePlanClick = (plan) => {
        if (plan.name === 'Trial') { navigate('/login'); return; }
        const base = checkoutUrls[plan.name];
        const email = client?.email || '';
        window.open(email ? `${base}?checkout[email]=${email}` : base, '_blank');
    };

    const plans = [
        { name: 'Trial', price: 'Free', period: '7 days', color: 'border-slate-200', btn: 'bg-slate-900 text-white hover:bg-black', features: ['1 website', 'Basic AI responses', 'Appointment booking', '100 messages included', '7 day free trial'] },
        { name: 'Starter', price: '$29', period: 'per month', color: 'border-blue-600 shadow-[0_20px_60px_-15px_rgba(37,99,235,0.35)]', badge: 'Most Popular', btn: 'bg-blue-600 text-white hover:bg-blue-700', features: ['1 website', 'Advanced AI model', '10,000 messages/month', 'Lead capture', 'Priority support'] },
        { name: 'Business', price: '$79', period: 'per month', color: 'border-slate-200', btn: 'bg-slate-900 text-white hover:bg-black', features: ['3 websites', 'Premium AI model', 'Unlimited messages', 'Custom branding', 'Dedicated support'] },
    ];

    const features = [
        { d: "M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z", title: '24/7 Customer Support', desc: 'Your customers get instant replies — day or night, in any language. No missed message, ever.' },
        { d: "M8 7V3m8 4V3M3 11h18M5 19h14a2 2 0 002-2v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7a2 2 0 002 2z", title: 'Automated Appointment Booking', desc: 'AI collects name, date, time and phone — then saves the booking automatically. Zero manual effort.' },
        { d: "M13 10V3L4 14h7v7l9-11h-7z", title: 'Smart Lead Capture', desc: 'Every visitor interaction is saved. Wake up to qualified leads ready for follow-up.' },
        { d: "M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4", title: 'One-Line Installation', desc: 'Paste one script tag on any website — WordPress, Wix, Shopify, or custom. Live in 60 seconds.' },
        { d: "M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01", title: 'Fully Branded', desc: 'Your bot name, your colors, your tone. Completely white-labeled for your business.' },
        { d: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z", title: 'Real-Time Dashboard', desc: 'Monitor conversations, bookings, and performance from one clean dashboard.' },
    ];

    return (
        <div className="min-h-screen bg-white font-sans overflow-x-hidden text-slate-900 antialiased selection:bg-blue-600 selection:text-white">

                        {/* NAVBAR - Fixed: White on Dark Hero, Black on Scroll */}
            <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'bg-white/90 backdrop-blur-xl shadow-[0_1px_0_rgba(0,0,0,0.06)] py-3' : 'bg-[#070B14]/80 backdrop-blur-md py-4'}`}>
                <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                        <div className={`w-9 h-9 rounded-[10px] flex items-center justify-center shadow-lg transition-colors ${scrolled ? 'bg-slate-900' : 'bg-white'}`}><span className={`font-black tracking-tighter ${scrolled ? 'text-white' : 'text-slate-900'}`}>V</span></div>
                        <span className={`text-[19px] font-bold tracking-tight transition-colors ${scrolled ? 'text-slate-900' : 'text-white'}`}>Veloxa</span>
                        <span className="hidden sm:inline-flex text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full font-semibold border border-blue-400/30">AI</span>
                    </div>
                    <div className={`hidden md:flex items-center gap-8 text-[14px] font-medium transition-colors ${scrolled ? 'text-slate-500' : 'text-slate-300'}`}>
                        <a href="#problem" className={`transition-colors ${scrolled ? 'hover:text-slate-900' : 'hover:text-white'}`}>Problem</a>
                        <a href="#features" className={`transition-colors ${scrolled ? 'hover:text-slate-900' : 'hover:text-white'}`}>Features</a>
                        <a href="#how" className={`transition-colors ${scrolled ? 'hover:text-slate-900' : 'hover:text-white'}`}>How it works</a>
                        <a href="#pricing" className={`transition-colors ${scrolled ? 'hover:text-slate-900' : 'hover:text-white'}`}>Pricing</a>
                    </div>
                    <div className="hidden md:flex items-center gap-2">
                        <button onClick={() => navigate('/login')} className={`text-sm font-medium px-4 py-2.5 transition-colors ${scrolled ? 'text-slate-700 hover:text-blue-600' : 'text-white hover:text-blue-300'}`}>Sign In</button>
                        <button onClick={() => navigate('/login')} className={`text-sm px-5 py-2.5 rounded-full hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg ${scrolled ? 'bg-slate-900 text-white hover:bg-black' : 'bg-white text-slate-900 hover:bg-slate-100'}`}>Start Free →</button>
                    </div>
                    <button onClick={() => setMobileMenu(!mobileMenu)} className={`md:hidden p-2 ${scrolled ? 'text-slate-900' : 'text-white'}`}>{mobileMenu ? '✕' : '☰'}</button>
                </div>
                {mobileMenu && <div className="md:hidden bg-white border-t px-6 py-4 flex flex-col gap-3 text-sm text-slate-700"><a href="#features">Features</a><a href="#pricing">Pricing</a><button onClick={() => navigate('/login')} className="bg-slate-900 text-white py-3 rounded-full">Start Free Trial</button></div>}
            </nav>

            {/* HERO - DARK VIP */}
            <section className="relative pt-32 pb-16 lg:pt-36 lg:pb-24 px-6 bg-[#070B14] text-white overflow-hidden">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-blue-600/25 blur-[120px] rounded-full" />
                    <div className="absolute top-[40%] -left-40 w-[400px] h-[400px] bg-purple-600/20 blur-[100px] rounded-full" />
                    <div className="absolute inset-0 opacity-[0.15]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)', backgroundSize: '56px 56px', maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)' }} />
                </div>

                <div className="max-w-6xl mx-auto relative grid lg:grid-cols-[1.05fr_0.95fr] gap-14 items-center">
                    <div>
                        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 backdrop-blur px-3.5 py-1.5 rounded-full text-[12px] font-medium text-blue-200 mb-6">
                            <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span></span>
                            Live Now — 2,418 conversations handled today
                        </div>
                        <h1 className="text-[42px] leading-[1.05] sm:text-6xl font-bold tracking-[-0.04em] mb-6">
                            Never miss another<br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-violet-400 to-blue-300">customer again.</span>
                        </h1>
                        <p className="text-[17px] leading-relaxed text-slate-400 max-w-[520px] mb-8">
                            Veloxa is your AI employee that replies in <b className="text-white">under 2 seconds</b>, books appointments and captures leads — while you sleep, while you're busy, while you're closed.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <button onClick={() => setDemoOpen(true)} className="bg-white text-slate-900 px-7 py-4 rounded-full font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_10px_40px_rgba(255,255,255,0.2)]">Try Live Demo — It's Free</button>
                            <button onClick={() => navigate('/login')} className="bg-white/10 border border-white/15 backdrop-blur px-7 py-4 rounded-full font-semibold hover:bg-white/15 transition-all">Start 7-Day Trial →</button>
                        </div>
                        <p className="text-[12px] text-slate-500 mt-4 tracking-wide">No credit card required · Setup in 60 seconds · Cancel anytime</p>
                    </div>

                    {/* AUTO CHAT MOCKUP */}
                    <div className="relative">
                        <div className="absolute -inset-4 bg-gradient-to-r from-blue-600/30 to-purple-600/30 blur-2xl rounded-[32px]" />
                        <div className="relative bg-[#0F1626] border border-white/10 rounded-[24px] overflow-hidden shadow-2xl">
                            <div className="flex items-center gap-2 px-5 py-4 border-b border-white/10">
                                <span className="w-3 h-3 rounded-full bg-[#FF5F57]" /><span className="w-3 h-3 rounded-full bg-[#FEBC2E]" /><span className="w-3 h-3 rounded-full bg-[#28C840]" />
                                <span className="ml-3 text-[12px] text-slate-400 bg-white/5 px-3 py-1 rounded-full flex-1 text-center">mybusiness.com — Veloxa Live</span>
                            </div>
                            <div className="p-4 h-[340px] flex flex-col gap-3 overflow-hidden bg-[#0A0F1E]">
                                {autoChat.map((m, i) => (
                                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-[fadeUp_0.5s_ease_both]`}>
                                        <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-[14px] leading-relaxed ${m.role === 'user' ? 'bg-blue-600 text-white rounded-br-md' : 'bg-white/10 text-slate-100 border border-white/10 rounded-bl-md'}`}>{m.text}</div>
                                    </div>
                                ))}
                                <div className="mt-auto flex items-center gap-2 text-[12px] text-slate-500"><span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" /> AI is typing... · Avg reply 1.8s</div>
                            </div>
                            <div className="p-3 border-t border-white/10 flex gap-2">
                                <div className="flex-1 bg-white/5 rounded-full px-4 py-2.5 text-[13px] text-slate-400">Ask anything...</div>
                                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white">→</div>
                            </div>
                        </div>
                        <div className="absolute -bottom-4 -left-4 bg-white text-slate-900 rounded-2xl shadow-2xl px-4 py-3 flex items-center gap-3 animate-[float_3s_ease-in-out_infinite]">
                            <span className="w-9 h-9 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold">✓</span>
                            <div><p className="text-[13px] font-bold leading-none">Booking Confirmed</p><p className="text-[11px] text-slate-500 mt-1">Ahmed Khan · Tomorrow 5 PM</p></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* PROBLEM - Ye sab se important section hai */}
            <section id="problem" className="py-20 lg:py-24 px-6 bg-white">
                <div className="max-w-6xl mx-auto">
                    <Reveal><div className="text-center max-w-2xl mx-auto mb-12"><span className="text-[12px] font-bold tracking-[0.2em] text-red-500 uppercase">The Problem</span><h2 className="text-3xl sm:text-[40px] font-bold tracking-tight leading-[1.1] mt-3">Your business is losing customers <span className="text-slate-400">while you're not looking.</span></h2></div></Reveal>
                    <div className="grid md:grid-cols-3 gap-4">
                        {[
                            { num: '11:42 PM', title: 'Customer messages at night', desc: 'You reply next morning. By then, they already booked with your competitor.', loss: '- 1 Lead Lost' },
                            { num: 'Missed Call', title: 'You were busy with a client', desc: 'Phone rang, you couldn\'t pick up. That call never comes back.', loss: '- 1 Appointment Lost' },
                            { num: '2 Hours Late', title: 'Slow reply on website', desc: 'Visitor waited, got bored, closed the tab. You never even knew they came.', loss: '- 1 Sale Lost' },
                        ].map((c, i) => (
                            <Reveal key={i} delay={i * 0.12}>
                                <div className="group h-full bg-slate-50 hover:bg-slate-900 hover:text-white rounded-[24px] p-7 transition-all duration-500 border border-slate-100 hover:-translate-y-1.5 hover:shadow-2xl">
                                    <p className="text-[11px] font-bold tracking-widest text-red-500 bg-red-50 group-hover:bg-white/10 group-hover:text-red-300 px-3 py-1.5 rounded-full inline-block">{c.num}</p>
                                    <h3 className="text-[19px] font-bold mt-5 leading-snug">{c.title}</h3>
                                    <p className="text-[14px] leading-relaxed text-slate-500 group-hover:text-slate-300 mt-2">{c.desc}</p>
                                    <p className="text-[13px] font-bold text-red-600 group-hover:text-red-400 mt-5">{c.loss}</p>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                    <Reveal delay={0.2}><p className="text-center mt-10 text-[15px] text-slate-500">Veloxa fixes all 3 — <b className="text-slate-900">instant reply, auto booking, auto lead capture.</b> ↓</p></Reveal>
                </div>
            </section>

            {/* FEATURES */}
            <section id="features" className="py-20 px-6 bg-slate-50/70 border-y border-slate-100">
                <div className="max-w-6xl mx-auto">
                    <Reveal><div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"><div><span className="text-blue-600 text-[12px] font-bold tracking-[0.2em] uppercase">Features</span><h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-2">One AI employee.<br />Three jobs done.</h2></div><p className="text-slate-500 text-[15px] max-w-sm leading-relaxed">Support, booking and leads — all handled by one assistant that never sleeps.</p></div></Reveal>
                    <div className="grid md:grid-cols-3 gap-4">
                        {features.map((f, i) => (
                            <Reveal key={i} delay={(i % 3) * 0.1}>
                                <div className="bg-white rounded-[24px] p-7 border border-slate-100 hover:border-blue-200 hover:shadow-[0_20px_50px_-20px_rgba(37,99,235,0.25)] hover:-translate-y-1 transition-all duration-500 h-full">
                                    <div className="w-11 h-11 bg-slate-900 text-white rounded-xl flex items-center justify-center mb-5"><Icon d={f.d} /></div>
                                    <h3 className="font-bold text-[17px] mb-2">{f.title}</h3>
                                    <p className="text-[14px] text-slate-500 leading-relaxed">{f.desc}</p>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* HOW */}
            <section id="how" className="py-20 px-6 bg-white">
                <div className="max-w-5xl mx-auto text-center">
                    <Reveal><h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Live in 3 steps. <span className="text-slate-400">60 seconds.</span></h2><p className="text-slate-500 mt-3">No developer needed.</p></Reveal>
                    <div className="grid md:grid-cols-3 gap-6 mt-12 text-left">
                        {[{ n: '01', t: 'Create Account', d: 'Tell us your business name, services & timings. 2 minutes.' }, { n: '02', t: 'Train Your Bot', d: 'Add prices, FAQs, timings. Bot learns your business.' }, { n: '03', t: 'Paste & Go Live', d: 'Copy one line. Paste on your site. Done.' }].map((s, i) => (
                            <Reveal key={i} delay={i * 0.15}><div className="bg-white border border-slate-100 rounded-[24px] p-7 hover:shadow-xl transition-all"><p className="text-[32px] font-black text-slate-100">{s.n}</p><h3 className="font-bold text-lg -mt-2">{s.t}</h3><p className="text-sm text-slate-500 mt-2 leading-relaxed">{s.d}</p></div></Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* PRICING */}
            <section id="pricing" className="py-20 px-6 bg-slate-50/70 border-t border-slate-100">
                <div className="max-w-5xl mx-auto">
                    <Reveal><div className="text-center mb-12"><h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Simple pricing. No surprises.</h2><p className="text-slate-500 mt-3">Start free. Upgrade when you're ready.</p></div></Reveal>
                    <div className="grid md:grid-cols-3 gap-5 items-stretch">
                        {plans.map((plan, i) => (
                            <Reveal key={i} delay={i * 0.12} className="h-full">
                                <div className={`bg-white border-2 ${plan.color} rounded-[28px] p-7 relative h-full flex flex-col hover:-translate-y-1.5 transition-all duration-300`}>
                                    {plan.badge && <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[11px] px-4 py-1.5 rounded-full font-semibold whitespace-nowrap">{plan.badge}</div>}
                                    <h3 className="font-bold text-lg">{plan.name}</h3>
                                    <div className="my-5"><span className="text-[42px] font-bold tracking-tight leading-none">{plan.price}</span><span className="text-slate-400 text-sm ml-2">/ {plan.period}</span></div>
                                    <ul className="space-y-3 mb-7 flex-1">{plan.features.map((f, j) => <li key={j} className="text-[14px] text-slate-600 flex gap-2.5"><span className="text-green-600 font-bold">✓</span>{f}</li>)}</ul>
                                    <button onClick={() => handlePlanClick(plan)} className={`w-full py-3.5 rounded-full font-semibold text-sm transition-all ${plan.btn}`}>{plan.name === 'Trial' ? 'Start Free Trial →' : `Get ${plan.name} →`}</button>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 px-6 bg-[#070B14] text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.35),transparent_65%)]" />
                <Reveal><div className="max-w-2xl mx-auto text-center relative"><h2 className="text-3xl sm:text-[42px] font-bold tracking-tight leading-[1.1]">Your next customer is<br />on your website <span className="text-blue-400">right now.</span></h2><p className="text-slate-400 mt-4">Don't let them leave without talking to you.</p><div className="flex flex-col sm:flex-row gap-3 justify-center mt-8"><button onClick={() => setDemoOpen(true)} className="bg-white text-slate-900 px-8 py-4 rounded-full font-bold hover:scale-[1.02] transition-all">Try Live Demo First</button><button onClick={() => navigate('/login')} className="bg-blue-600 text-white px-8 py-4 rounded-full font-bold hover:bg-blue-700 transition-all">Start Free Trial →</button></div><p className="text-[12px] text-slate-500 mt-4">7 days free · No credit card · Cancel anytime</p></div></Reveal>
            </section>

            <footer className="py-8 px-6 bg-[#070B14] border-t border-white/10 text-slate-400 text-sm"><div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-4"><p>© 2026 Veloxa AI. All rights reserved.</p><div className="flex gap-6"><a href="#features">Features</a><a href="#pricing">Pricing</a><a href="/privacy" target="_blank">Privacy</a></div></div></footer>

            {/* DEMO MODAL */}
            {demoOpen && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setDemoOpen(false)}>
                    <div className="bg-white rounded-t-[24px] sm:rounded-[24px] w-full max-w-[400px] overflow-hidden shadow-2xl animate-[slideUp_0.35s_cubic-bezier(0.22,1,0.36,1)_both]" onClick={e => e.stopPropagation()}>
                        <div className="bg-slate-900 px-5 py-4 flex justify-between items-center"><div className="flex items-center gap-2.5"><span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse" /><span className="text-white font-semibold text-[14px]">Veloxa AI — Live Demo</span></div><button onClick={() => setDemoOpen(false)} className="text-white/60 hover:text-white">✕</button></div>
                        <div className="h-[320px] overflow-y-auto p-4 space-y-3 bg-slate-50">
                            {messages.map((m, i) => <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-[14px] leading-relaxed ${m.role === 'user' ? 'bg-blue-600 text-white rounded-br-md' : 'bg-white shadow-sm border border-slate-100 rounded-bl-md'}`}>{m.text}</div></div>)}
                            {typing && <div className="bg-white px-4 py-2.5 rounded-2xl w-fit text-slate-400 text-sm animate-pulse">● ● ●</div>}
                            <div ref={messagesEndRef} />
                        </div>
                        <div className="px-3 pt-2 flex gap-2">{['Book Appointment', 'Pricing', 'Timings'].map(q => <button key={q} onClick={() => sendDemo(q)} className="text-[12px] bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full font-medium hover:bg-blue-100">{q}</button>)}</div>
                        <div className="p-3 flex gap-2"><input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendDemo()} placeholder="Type a message..." className="flex-1 border border-slate-200 rounded-full px-4 py-2.5 text-sm outline-none focus:border-blue-500" /><button onClick={() => sendDemo()} className="bg-slate-900 text-white w-10 h-10 rounded-full shrink-0">→</button></div>
                        <button onClick={() => { setDemoOpen(false); navigate('/login'); }} className="w-full text-center text-[12px] text-blue-600 pb-4 font-medium hover:underline">Ready for your business? Start free →</button>
                    </div>
                </div>
            )}

            <style>{`
        @keyframes fadeUp { from { opacity:0; transform: translateY(12px);} to { opacity:1; transform: translateY(0);} }
        @keyframes slideUp { from { opacity:0; transform: translateY(24px) scale(0.98);} to { opacity:1; transform: translateY(0) scale(1);} }
        @keyframes float { 0%,100% { transform: translateY(0);} 50% { transform: translateY(-6px);} }
      `}</style>
        </div>
    );
}