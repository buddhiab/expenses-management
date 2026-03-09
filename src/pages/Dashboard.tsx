import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendingUp, Wallet } from "lucide-react";
import AddGoalModal from "@/components/AddGoalModal";

export default function Dashboard() {
    const [transactions, setTransactions] = useState<any[]>([]);
    const [goal, setGoal] = useState<any>(null);
    const [balance, setBalance] = useState(0);
    const [loading, setLoading] = useState(true);
    const [spendingStats, setSpendingStats] = useState<any[]>([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    async function fetchDashboardData() {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // 1. Fetch Recent Transactions
            const { data: txData, error: txError } = await supabase
                .from('transactions')
                .select(`*, categories ( name, color, type )`)
                .eq('user_id', user.id)
                .order('date', { ascending: false })
                .limit(5);

            if (txError) throw txError;
            if (txData) setTransactions(txData);

            // 2. Fetch Goal
            const { data: goalData } = await supabase
                .from('savings_goals')
                .select('*')
                .eq('user_id', user.id)
                .maybeSingle();
            if (goalData) setGoal(goalData);

            // 3. Calculate Balance & Stats
            const { data: allTx } = await supabase
                .from('transactions')
                .select(`amount, categories ( name, type )`)
                .eq('user_id', user.id);

            if (allTx) {
                const total = allTx.reduce((acc, curr: any) => {
                    return curr.categories.type === 'income' ? acc + curr.amount : acc - curr.amount;
                }, 0);
                setBalance(total);

                // Stats
                const expenses = allTx.filter((t: any) => t.categories.type === 'expense');
                const totalExpense = expenses.reduce((acc, t: any) => acc + t.amount, 0);
                const groups: any = {};
                expenses.forEach((t: any) => {
                    const name = t.categories.name;
                    if (!groups[name]) groups[name] = 0;
                    groups[name] += t.amount;
                });
                const stats = Object.keys(groups)
                    .map(name => ({
                        label: name,
                        amount: groups[name],
                        val: totalExpense > 0 ? Math.round((groups[name] / totalExpense) * 100) : 0
                    }))
                    .sort((a, b) => b.amount - a.amount)
                    .slice(0, 3);
                setSpendingStats(stats);
            }

        } catch (error) {
            console.error("Error:", error);
        } finally {
            setLoading(false);
        }
    }

    // Helper to format Rupees
    const formatRs = (amount: number) => {
        return 'Rs. ' + amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const goalPercentage = goal ? Math.min(Math.round((goal.current_amount / goal.target_amount) * 100), 100) : 0;

    return (
        <div className="min-h-screen bg-background-content p-8 flex flex-col gap-8 max-w-7xl mx-auto w-full text-white">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 p-6 bg-[#0a1b15] border-emerald-border/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <p className="text-text-muted text-sm font-medium mb-1 relative z-10">Total Balance</p>
                    <div className="flex items-baseline gap-4 mb-4 relative z-10">
                        {/* UPDATE 1: Rupee Balance */}
                        <h2 className="text-4xl font-bold">{formatRs(balance)}</h2>
                        <span className="flex items-center text-primary text-sm font-bold bg-primary/10 px-2 py-0.5 rounded-lg">
                            <TrendingUp size={14} className="mr-1" /> Active
                        </span>
                    </div>
                    <div className="h-32 w-full mt-4 flex items-end gap-1 relative z-10">
                        {[30, 45, 40, 60, 55, 75, 70, 90].map((h, i) => (
                            <div key={i} className="w-full bg-primary/20 hover:bg-primary/30 transition-colors rounded-t-sm" style={{ height: `${h}%` }} />
                        ))}
                    </div>
                </Card>

                <Card className="p-6 flex flex-col items-center justify-center">
                    <div className="w-full flex justify-between mb-4">
                        <CardTitle className="flex items-center gap-2">
                            <Wallet className="w-4 h-4 text-primary" /> Goal
                        </CardTitle>
                        <span className="material-symbols-outlined text-text-muted cursor-pointer">more_horiz</span>
                    </div>
                    {goal ? (
                        <>
                            <div className="relative w-32 h-32 flex items-center justify-center">
                                <svg className="w-full h-full -rotate-90">
                                    <circle className="text-white/5" cx="64" cy="64" r="58" fill="transparent" stroke="currentColor" strokeWidth="8" />
                                    <circle className="text-primary transition-all duration-1000 ease-out" cx="64" cy="64" r="58" fill="transparent" stroke="currentColor" strokeWidth="10" strokeDasharray="364" strokeDashoffset={364 - (364 * goalPercentage) / 100} strokeLinecap="round" />
                                </svg>
                                <span className="absolute text-xl font-bold">{goalPercentage}%</span>
                            </div>
                            <div className="text-center mt-4">
                                <p className="text-sm font-bold">{goal.name}</p>
                                {/* UPDATE 2: Rupee Goal */}
                                <p className="text-xs text-text-muted">
                                    {formatRs(goal.current_amount)} of {formatRs(goal.target_amount)}
                                </p>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-40 text-text-muted">
                            <p className="mb-2 font-medium">No Active Goal</p>
                            <AddGoalModal onGoalAdded={fetchDashboardData} />
                        </div>
                    )}
                </Card>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">Recent Transactions</h2>
                        <Button variant="link" className="text-primary text-sm p-0">View All</Button>
                    </div>
                    <Card className="bg-charcoal-card border-none">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-b border-white/5 hover:bg-transparent">
                                    <TableHead className="text-text-muted">Vendor</TableHead>
                                    <TableHead className="text-text-muted">Date</TableHead>
                                    <TableHead className="text-text-muted">Category</TableHead>
                                    <TableHead className="text-right text-text-muted">Amount</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow><TableCell colSpan={4} className="text-center py-8 text-text-muted">Loading...</TableCell></TableRow>
                                ) : (
                                    transactions.map((tx: any) => (
                                        <TableRow key={tx.id} className="border-b border-white/5 hover:bg-white/5">
                                            <TableCell className="font-bold">{tx.vendor}</TableCell>
                                            <TableCell className="text-text-muted">{new Date(tx.date).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                <span className="px-2 py-1 rounded-full text-[10px] font-bold" style={{ backgroundColor: `${tx.categories?.color}20`, color: tx.categories?.color }}>
                                                    {tx.categories?.name}
                                                </span>
                                            </TableCell>
                                            {/* UPDATE 3: Rupee Table Row */}
                                            <TableCell className={`text-right font-bold ${tx.categories?.type === 'income' ? 'text-primary' : 'text-white'}`}>
                                                {tx.categories?.type === 'income' ? '+' : '-'}{formatRs(tx.amount).replace('Rs. ', 'Rs.')}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </div>

                <div className="flex flex-col gap-6">
                    <Card className="p-6">
                        <CardTitle className="mb-6">Spending Analysis</CardTitle>
                        <div className="space-y-6">
                            {spendingStats.length > 0 ? (
                                spendingStats.map(stat => (
                                    <div key={stat.label} className="space-y-2">
                                        <div className="flex justify-between text-xs font-bold text-text-muted uppercase">
                                            <span>{stat.label}</span>
                                            <span className="text-white">{stat.val}%</span>
                                        </div>
                                        <Progress value={stat.val} className="bg-white/5" />
                                    </div>
                                ))
                            ) : <p className="text-text-muted text-sm text-center py-4">No expenses yet</p>}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}