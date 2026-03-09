import { NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { LayoutDashboard, ReceiptText, Wallet, Landmark, BarChart3, ShieldCheck, HelpCircle, LogOut } from 'lucide-react';

const navItems = [
    // FIX 1: Changed path from '/' to '/dashboard'
    { icon: <LayoutDashboard size={20} />, label: 'Overview', path: '/dashboard' },
    { icon: <ReceiptText size={20} />, label: 'Transactions', path: '/transactions' },
    { icon: <Wallet size={20} />, label: 'Budgets', path: '/budgets' },
    { icon: <Landmark size={20} />, label: 'Connect Bank', path: '/onboarding' },
    { icon: <BarChart3 size={20} />, label: 'Analytics', path: '/analytics' },
    { icon: <ShieldCheck size={20} />, label: 'Security', path: '/security' },
];

export default function Sidebar() {
    const navigate = useNavigate();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/login');
    };

    return (
        <aside className="w-64 bg-charcoal-nav border-r border-emerald-subtle flex flex-col justify-between p-4 h-screen shrink-0">
            <div className="flex flex-col gap-8">
                {/* Logo */}
                <div className="flex items-center gap-3 px-2">
                    <div className="bg-primary rounded-lg p-2 flex items-center justify-center text-background-dark">
                        <span className="material-symbols-outlined font-bold">payments</span>
                    </div>
                    {/* FIX 2: Point the Logo to /dashboard as well */}
                    <NavLink to="/dashboard" className="flex flex-col">
                        <h1 className="text-white text-lg font-bold leading-none">SpendWise</h1>
                        <p className="text-text-muted text-xs font-normal">Premium Finance</p>
                    </NavLink>
                </div>

                {/* Nav Links */}
                <nav className="flex flex-col gap-2">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-3 rounded-xl transition-colors ${isActive
                                    ? 'bg-emerald-subtle text-primary shadow-sm'
                                    : 'text-text-muted hover:bg-emerald-subtle/50'
                                }`
                            }
                        >
                            {item.icon}
                            <p className="text-sm font-medium">{item.label}</p>
                        </NavLink>
                    ))}
                </nav>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-col gap-4">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-3 py-2 text-text-muted hover:text-red-400 cursor-pointer transition-colors w-full"
                >
                    <LogOut size={20} />
                    <p className="text-sm font-medium">Log Out</p>
                </button>

                <div className="flex items-center gap-3 px-3 py-2 text-text-muted hover:text-white cursor-pointer transition-colors">
                    <HelpCircle size={20} />
                    <p className="text-sm font-medium">Support Center</p>
                </div>
            </div>
        </aside>
    );
}