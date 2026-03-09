import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, BarChart3, Wallet, ShieldCheck, PieChart, Landmark, Star, CheckCircle2 } from 'lucide-react';

// Simplified Bank Icon Component for the Landing Page
const BankLogo = ({ domain, name, color, initial }: any) => {
    const [error, setError] = useState(false);
    return (
        <div className="flex flex-col items-center gap-2 group cursor-default">
            <div className={`w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden transition-all group-hover:border-emerald-500/50 group-hover:scale-110 shadow-lg`}>
                {!error ? (
                    <img
                        src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
                        alt={name}
                        className="w-8 h-8 object-contain opacity-80 group-hover:opacity-100 transition-opacity"
                        onError={() => setError(true)}
                    />
                ) : (
                    <div className={`w-full h-full flex items-center justify-center font-bold text-sm ${color}`}>
                        {initial}
                    </div>
                )}
            </div>
            <span className="text-xs text-text-muted group-hover:text-emerald-500 transition-colors">{name}</span>
        </div>
    );
};

export default function Landing() {
    const navigate = useNavigate();

    const banks = [
        { name: 'Commercial', domain: 'combank.lk', color: 'bg-blue-600', initial: 'CB' },
        { name: 'Sampath', domain: 'sampath.lk', color: 'bg-orange-600', initial: 'SB' },
        { name: 'HNB', domain: 'hnb.net', color: 'bg-yellow-600', initial: 'HNB' },
        { name: 'BOC', domain: 'boc.lk', color: 'bg-amber-500', initial: 'BOC' },
        { name: 'Peoples', domain: 'peoplesbank.lk', color: 'bg-red-700', initial: 'PB' },
        { name: 'Nations Trust', domain: 'nationstrust.com', color: 'bg-blue-800', initial: 'NTB' },
    ];

    return (
        <div className="min-h-screen bg-[#050505] text-white font-sans flex flex-col selection:bg-emerald-500 selection:text-black">

            {/* 1. NAVBAR */}
            <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#050505]/80 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-emerald-500 rounded-lg p-1.5 text-black">
                            <Wallet size={20} />
                        </div>
                        <span className="font-bold text-lg tracking-tight">SpendWise</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" onClick={() => navigate('/login')} className="text-sm font-medium text-text-muted hover:text-white hover:bg-white/5">
                            Log In
                        </Button>
                        <Button onClick={() => navigate('/signup')} className="bg-emerald-500 text-black hover:bg-emerald-400 font-bold text-xs px-5 h-9 rounded-full transition-all hover:shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)]">
                            Get Started
                        </Button>
                    </div>
                </div>
            </nav>

            <main className="flex-1 flex flex-col">

                {/* 2. HERO SECTION */}
                <section className="relative pt-32 pb-20 px-6 overflow-hidden">
                    {/* Background Effects */}
                    <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

                    <div className="relative max-w-4xl mx-auto text-center z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-emerald-400 mb-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            #1 Finance App in Sri Lanka
                        </div>

                        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-tight animate-in fade-in slide-in-from-bottom-6 duration-700">
                            Master your Rupees. <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">
                                Build your Wealth.
                            </span>
                        </h1>

                        <p className="text-lg text-text-muted max-w-2xl mx-auto mb-10 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700">
                            Stop guessing where your salary goes. Track expenses in <b>LKR</b>, sync with local banks, and plan your financial future—from Colombo to Jaffna.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-10 duration-1000">
                            <Button onClick={() => navigate('/signup')} className="bg-emerald-500 text-black hover:bg-emerald-400 font-bold h-12 px-8 text-lg rounded-full w-full sm:w-auto">
                                Start Free in Sri Lanka
                            </Button>
                            <Button onClick={() => navigate('/login')} variant="outline" className="border-white/10 text-white hover:bg-white/5 h-12 px-8 text-lg rounded-full w-full sm:w-auto">
                                View Demo
                            </Button>
                        </div>
                    </div>
                </section>

                {/* 3. BANK TICKER (SRI LANKA SPECIFIC) */}
                <section className="py-10 border-y border-white/5 bg-white/[0.02]">
                    <div className="max-w-6xl mx-auto px-6 text-center">
                        <p className="text-sm font-medium text-text-muted uppercase tracking-wider mb-8">
                            Compatible with major Sri Lankan Banks
                        </p>
                        <div className="flex flex-wrap justify-center gap-8 md:gap-16 grayscale hover:grayscale-0 transition-all duration-500">
                            {banks.map((bank) => (
                                <BankLogo key={bank.name} {...bank} />
                            ))}
                        </div>
                    </div>
                </section>

                {/* 4. FEATURES GRID */}
                <section className="py-24 px-6">
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-16 space-y-4">
                            <h2 className="text-3xl md:text-4xl font-bold">Everything you need to grow</h2>
                            <p className="text-text-muted text-lg max-w-2xl mx-auto">
                                Powerful tools designed for the Sri Lankan economy. Handle inflation, savings, and daily expenses with ease.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <Card className="bg-charcoal-card border-white/5 hover:border-emerald-500/30 transition-all hover:-translate-y-1">
                                <CardHeader>
                                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4 text-emerald-500">
                                        <Landmark size={24} />
                                    </div>
                                    <CardTitle className="text-xl">LKR & Foreign Currency</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="text-text-muted text-base">
                                        Track your assets in Rupees (Rs) or USD. Perfect for freelancers and expats earning in foreign currency.
                                    </CardDescription>
                                </CardContent>
                            </Card>

                            <Card className="bg-charcoal-card border-white/5 hover:border-emerald-500/30 transition-all hover:-translate-y-1">
                                <CardHeader>
                                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4 text-blue-500">
                                        <PieChart size={24} />
                                    </div>
                                    <CardTitle className="text-xl">Smart Budgeting</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="text-text-muted text-base">
                                        Set monthly limits for 'Food', 'Transport', or 'Tuk Tuks'. Get alerts before you overspend your salary.
                                    </CardDescription>
                                </CardContent>
                            </Card>

                            <Card className="bg-charcoal-card border-white/5 hover:border-emerald-500/30 transition-all hover:-translate-y-1">
                                <CardHeader>
                                    <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-4 text-purple-500">
                                        <ShieldCheck size={24} />
                                    </div>
                                    <CardTitle className="text-xl">Bank-Grade Security</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="text-text-muted text-base">
                                        We use 256-bit encryption. Your financial data stays private and is never sold to third parties.
                                    </CardDescription>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </section>

                {/* 5. SRI LANKAN TESTIMONIALS */}
                <section className="py-24 px-6 bg-[#0a0a0a]">
                    <div className="max-w-6xl mx-auto">
                        <h2 className="text-3xl font-bold text-center mb-16">Loved by locals</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { name: "Kavinda Perera", role: "Software Engineer, Colombo", text: "Finally an app that understands Sri Lankan banks! Connecting my ComBank account was instant. Highly recommend." },
                                { name: "Sanduni Silva", role: "Freelancer, Kandy", text: "I earn in USD but spend in LKR. SpendWise helps me track the exchange rates and manage my taxes perfectly." },
                                { name: "Arjun Selvan", role: "Business Owner, Galle", text: "The budgeting feature saved me. I realized I was spending 20% of my income just on food delivery. Now I'm in control." }
                            ].map((review, i) => (
                                <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/5 relative">
                                    <div className="flex gap-1 text-emerald-500 mb-4">
                                        {[1, 2, 3, 4, 5].map(s => <Star key={s} size={16} fill="currentColor" />)}
                                    </div>
                                    <p className="text-lg mb-6 text-gray-300">"{review.text}"</p>
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-emerald-900/50 flex items-center justify-center font-bold text-emerald-500">
                                            {review.name[0]}
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm">{review.name}</p>
                                            <p className="text-xs text-text-muted">{review.role}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 6. FINAL CTA */}
                <section className="py-24 px-6 border-t border-white/10 relative overflow-hidden">
                    <div className="absolute inset-0 bg-emerald-500/5" />
                    <div className="max-w-3xl mx-auto text-center relative z-10 space-y-8">
                        <h2 className="text-4xl font-bold">Ready to take control?</h2>
                        <p className="text-xl text-text-muted">
                            Join 50,000+ Sri Lankans who are making smarter financial decisions today.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <Button onClick={() => navigate('/signup')} className="bg-emerald-500 text-black hover:bg-emerald-400 font-bold h-12 px-8 rounded-full">
                                Create Free Account <ArrowRight className="ml-2 w-4 h-4" />
                            </Button>
                        </div>
                        <p className="text-sm text-text-muted pt-4 flex items-center justify-center gap-2">
                            <CheckCircle2 size={14} className="text-emerald-500" /> No credit card required
                            <span className="mx-2">•</span>
                            <CheckCircle2 size={14} className="text-emerald-500" /> Cancel anytime
                        </p>
                    </div>
                </section>

            </main>

            {/* 7. FOOTER */}
            <footer className="py-12 border-t border-white/5 bg-[#020202] text-center text-text-muted text-sm">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p>&copy; 2026 SpendWise LK. Built with ❤️ in Colombo.</p>
                    <div className="flex gap-6">
                        <a href="#" className="hover:text-emerald-500 transition-colors">Privacy</a>
                        <a href="#" className="hover:text-emerald-500 transition-colors">Terms</a>
                        <a href="#" className="hover:text-emerald-500 transition-colors">Support</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}