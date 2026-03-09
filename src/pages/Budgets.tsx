import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Wallet, Utensils, Plane, ShoppingBasket, Clapperboard, Monitor, Trash2 } from "lucide-react";
import AddBudgetModal from "@/components/AddBudgetModal";

export default function Budgets() {
    const [budgets, setBudgets] = useState<any[]>([]);
    const [totals, setTotals] = useState({ spent: 0, limit: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBudgetData();
    }, []);

    async function fetchBudgetData() {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // 1. Get all budgets for the current user
            const { data: budgetData, error: budgetError } = await supabase
                .from('budgets')
                .select(`*, categories ( name, color, icon )`)
                .eq('user_id', user.id);

            if (budgetError) throw budgetError;

            // 2. Get all transactions to calculate spending
            const { data: txData } = await supabase
                .from('transactions')
                .select('amount, category_id')
                .eq('user_id', user.id)
                .eq('status', 'completed');

            if (!txData || !budgetData) return;

            // 3. Match transactions to budgets
            const processedBudgets = budgetData.map((b: any) => {
                const spent = txData
                    .filter((t: any) => t.category_id === b.category_id)
                    .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

                return { ...b, current: spent, total: b.limit_amount };
            });

            setBudgets(processedBudgets);

            // 4. Calculate Global Totals
            const totalLimit = processedBudgets.reduce((acc: number, b: any) => acc + b.total, 0);
            const totalSpent = processedBudgets.reduce((acc: number, b: any) => acc + b.current, 0);
            setTotals({ spent: totalSpent, limit: totalLimit });

        } catch (error) {
            console.error("Error loading budgets:", error);
        } finally {
            setLoading(false);
        }
    }

    async function deleteBudget(id: string) {
        if (!confirm("Remove this budget limit?")) return;
        const { error } = await supabase.from('budgets').delete().eq('id', id);
        if (!error) fetchBudgetData();
    }

    const getIcon = (iconName: string) => {
        const icons: any = {
            'coffee': <Utensils />, 'shopping-bag': <ShoppingBasket />, 'film': <Clapperboard />,
            'monitor': <Monitor />, 'plane': <Plane />, 'wallet': <Wallet />
        };
        return icons[iconName] || <Wallet />;
    };

    // Helper to format Rupees
    const formatRs = (amount: number) => {
        return 'Rs. ' + amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    return (
        <div className="flex-1 flex flex-col p-8 overflow-y-auto space-y-8 bg-background-content min-h-screen text-white">

            {/* Summary Card */}
            <Card className="bg-[#0a1b15] border border-emerald-subtle/50 shadow-2xl p-8 flex flex-col md:flex-row items-center justify-between">
                <div className="space-y-4">
                    <h3 className="text-2xl font-black tracking-tight">Total Budget Status</h3>
                    <div className="space-y-1">
                        <p className="text-text-muted text-lg font-medium">Total Monthly Spending</p>
                        {/* UPDATED: Currency */}
                        <p className="text-4xl font-black text-white">
                            {formatRs(totals.spent)} <span className="text-lg font-normal text-text-muted">/ {formatRs(totals.limit)}</span>
                        </p>
                    </div>
                </div>
                {/* Circular Indicator */}
                <div className="relative w-32 h-32 mt-6 md:mt-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                        <circle className="text-emerald-subtle/30" cx="50" cy="50" fill="transparent" r="40" stroke="currentColor" strokeWidth="8" />
                        <circle
                            className="text-primary transition-all duration-1000"
                            cx="50" cy="50" fill="transparent" r="40" stroke="currentColor" strokeWidth="8"
                            strokeDasharray="251.2"
                            strokeDashoffset={251.2 - (251.2 * (totals.limit > 0 ? Math.min(totals.spent / totals.limit, 1) : 0))}
                            strokeLinecap="round"
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center font-bold text-xl">
                        {totals.limit > 0 ? Math.round((totals.spent / totals.limit) * 100) : 0}%
                    </div>
                </div>
            </Card>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Main Grid */}
                <div className="flex-1 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold">Budget Categories</h2>
                        <AddBudgetModal onBudgetAdded={fetchBudgetData} />
                    </div>

                    {loading ? (
                        <p className="text-text-muted">Loading budgets...</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {budgets.map((cat) => {
                                const isOverBudget = cat.current > cat.total;
                                const percentage = Math.min((cat.current / cat.total) * 100, 100);

                                return (
                                    <Card key={cat.id} className="p-5 hover:border-primary/50 transition-all group bg-charcoal-card border-white/5 relative">

                                        <button
                                            onClick={() => deleteBudget(cat.id)}
                                            className="absolute top-4 right-4 text-text-muted hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 size={18} />
                                        </button>

                                        <div className="flex justify-between items-start mb-4 pr-6">
                                            <div className="p-3 rounded-xl" style={{ backgroundColor: `${cat.categories?.color}20`, color: cat.categories?.color }}>
                                                {getIcon(cat.categories?.icon)}
                                            </div>
                                            <div className="text-right">
                                                <p className="text-text-muted text-xs font-medium uppercase">Remaining</p>
                                                {/* UPDATED: Currency */}
                                                <p className={`text-xl font-bold ${isOverBudget ? 'text-red-500' : 'text-white'}`}>
                                                    {formatRs(cat.total - cat.current)}
                                                </p>
                                            </div>
                                        </div>
                                        <h4 className="text-lg font-bold mb-1">{cat.categories?.name}</h4>
                                        {/* UPDATED: Currency */}
                                        <p className="text-text-muted text-sm mb-4">
                                            {formatRs(cat.current)} of {formatRs(cat.total)}
                                        </p>
                                        <Progress value={percentage} className={`h-2.5 ${isOverBudget ? "bg-red-900/20" : "bg-white/5"}`} />
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}