import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, Plus, Bell, LogOut, ChevronDown, Shield, AlertTriangle, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AddTransactionModal from "@/components/AddTransactionModal";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Header() {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);

    // 1. NEW: Search & Notification State
    const [searchQuery, setSearchQuery] = useState('');
    const [notifications, setNotifications] = useState<any[]>([]);

    useEffect(() => {
        getProfile();
        checkBudgets(); // <--- Check for alerts on load

        // Listen for Auth Changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user || null);
            if (session?.user?.user_metadata?.avatar_url) {
                setAvatarUrl(session.user.user_metadata.avatar_url);
            }
        });
        return () => subscription.unsubscribe();
    }, []);

    async function getProfile() {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
        if (user?.user_metadata?.avatar_url) {
            setAvatarUrl(user.user_metadata.avatar_url);
        }
    }

    // 2. NEW: LOGIC TO CHECK BUDGETS
    async function checkBudgets() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch Budgets
        const { data: budgets } = await supabase.from('budgets').select('*, categories(name)').eq('user_id', user.id);
        // Fetch Transactions (This month only to be accurate, but for simplicity we fetch all)
        const { data: transactions } = await supabase.from('transactions').select('amount, category_id').eq('user_id', user.id);

        if (budgets && transactions) {
            const alerts: any[] = [];

            budgets.forEach(budget => {
                const spent = transactions
                    .filter((t: any) => t.category_id === budget.category_id)
                    .reduce((sum, t: any) => sum + t.amount, 0);

                if (spent > budget.limit_amount) {
                    alerts.push({
                        type: 'danger',
                        title: `Over Budget: ${budget.categories.name}`,
                        message: `You've spent Rs. ${spent.toLocaleString()} (Limit: Rs. ${budget.limit_amount.toLocaleString()})`
                    });
                }
            });

            setNotifications(alerts);
        }
    }

    async function handleLogout() {
        await supabase.auth.signOut();
        navigate('/login');
    }

    const handleSearch = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && searchQuery.trim() !== '') {
            navigate(`/transactions?q=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
        }
    };

    const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

    return (
        <>
            <header className="flex items-center justify-between px-8 py-4 border-b border-white/5 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-10 text-white">

                {/* SEARCH BAR */}
                <div className="flex items-center flex-1 max-w-md">
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                        <input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleSearch}
                            className="w-full bg-white/5 border-none rounded-xl pl-11 pr-4 py-2 text-sm text-white placeholder:text-text-muted focus:ring-1 focus:ring-primary transition-all outline-none"
                            placeholder="Search transactions..."
                            type="text"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <button
                        onClick={() => setIsTransactionModalOpen(true)}
                        className="hidden md:flex items-center gap-2 bg-emerald-500 text-black px-4 py-2 rounded-xl text-sm font-bold transition-transform hover:scale-[1.02] shadow-lg shadow-emerald-500/10"
                    >
                        <Plus size={18} />
                        <span>Add</span>
                    </button>

                    {/* 3. NEW: REAL NOTIFICATION DROPDOWN */}
                    <DropdownMenu>
                        <DropdownMenuTrigger className="outline-none relative">
                            <div className="text-text-muted hover:text-white transition-colors cursor-pointer">
                                <Bell size={22} />
                                {/* Only show Red Dot if there are alerts */}
                                {notifications.length > 0 && (
                                    <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#050505] animate-pulse"></span>
                                )}
                            </div>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-80 bg-[#1c2e26] border-white/10 text-white p-0 shadow-2xl">
                            <div className="px-4 py-3 border-b border-white/5 flex justify-between items-center">
                                <span className="font-bold text-sm">Notifications</span>
                                <span className="text-xs text-text-muted">{notifications.length} New</span>
                            </div>
                            <div className="max-h-[300px] overflow-y-auto">
                                {notifications.length > 0 ? (
                                    notifications.map((note, i) => (
                                        <div key={i} className="px-4 py-3 hover:bg-white/5 border-b border-white/5 flex gap-3">
                                            <div className="mt-1 min-w-[24px]">
                                                <AlertTriangle size={20} className="text-red-500" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-red-400">{note.title}</p>
                                                <p className="text-xs text-text-muted mt-1 leading-relaxed">{note.message}</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="px-4 py-8 text-center text-text-muted flex flex-col items-center">
                                        <Check size={32} className="text-emerald-500 mb-2 opacity-50" />
                                        <p className="text-sm">You are within budget!</p>
                                    </div>
                                )}
                            </div>
                            {notifications.length > 0 && (
                                <div onClick={() => navigate('/budgets')} className="p-2 text-center border-t border-white/5">
                                    <button className="text-xs text-emerald-500 font-bold hover:underline">Fix Budgets</button>
                                </div>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* PROFILE DROPDOWN */}
                    <DropdownMenu>
                        <DropdownMenuTrigger className="outline-none">
                            <div className="flex items-center gap-3 cursor-pointer group pl-6 border-l border-white/10">
                                <div className="text-right hidden md:block">
                                    <p className="text-sm font-bold text-white group-hover:text-emerald-500 transition-colors">
                                        {displayName}
                                    </p>
                                    <p className="text-xs text-text-muted">Pro Plan</p>
                                </div>
                                {avatarUrl ? (
                                    <div className="w-10 h-10 rounded-full bg-center bg-cover border-2 border-white/10 group-hover:border-emerald-500 transition-colors" style={{ backgroundImage: `url('${avatarUrl}')` }} />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 border-2 border-emerald-500/20 flex items-center justify-center text-emerald-500 font-bold group-hover:bg-emerald-500 group-hover:text-black transition-all">
                                        {user?.email?.substring(0, 2).toUpperCase()}
                                    </div>
                                )}
                                <ChevronDown size={14} className="text-text-muted" />
                            </div>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 bg-[#1c2e26] border-white/10 text-white">
                            <DropdownMenuLabel>My Account</DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-white/10" />
                            <DropdownMenuItem className="cursor-pointer hover:bg-white/5" onClick={() => navigate('/security')}>
                                <Shield className="mr-2 h-4 w-4" /> <span>Settings</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={handleLogout}>
                                <LogOut className="mr-2 h-4 w-4" /> <span>Log out</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>

            <AddTransactionModal
                isOpen={isTransactionModalOpen}
                onOpenChange={setIsTransactionModalOpen}
                onSuccess={() => window.location.reload()}
            />
        </>
    );
}