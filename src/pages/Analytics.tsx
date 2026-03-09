import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardTitle, CardContent, CardHeader } from "@/components/ui/card";
import {
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import { TrendingDown, TrendingUp, DollarSign } from "lucide-react";

export default function Analytics() {
    const [loading, setLoading] = useState(true);
    const [categoryData, setCategoryData] = useState<any[]>([]);
    const [monthlyData, setMonthlyData] = useState<any[]>([]);
    const [totals, setTotals] = useState({ income: 0, expense: 0 });

    useEffect(() => {
        processData();
    }, []);

    async function processData() {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // 1. Fetch all transactions with category info
            const { data: transactions } = await supabase
                .from('transactions')
                .select(`
                    amount,
                    date,
                    categories ( name, color, type )
                `)
                .eq('user_id', user.id);

            if (!transactions) return;

            // --- PROCESS PIE CHART DATA (Spending by Category) ---
            const expenses = transactions.filter((t: any) => t.categories.type === 'expense');
            const expensesByCategory: any = {};

            expenses.forEach((t: any) => {
                const name = t.categories.name;
                if (!expensesByCategory[name]) {
                    expensesByCategory[name] = { name, value: 0, color: t.categories.color };
                }
                expensesByCategory[name].value += t.amount;
            });

            // Convert object to array for Recharts
            const pieData = Object.values(expensesByCategory);
            setCategoryData(pieData);


            // --- PROCESS BAR CHART DATA (Income vs Expense) ---
            const income = transactions
                .filter((t: any) => t.categories.type === 'income')
                .reduce((acc, t) => acc + t.amount, 0);

            const totalExpense = expenses.reduce((acc, t) => acc + t.amount, 0);

            setTotals({ income, expense: totalExpense });

            // Simple Monthly View (Dummy data structure mixed with real totals for demo)
            setMonthlyData([
                { name: 'Prev', income: income * 0.8, expense: totalExpense * 0.9 },
                { name: 'Current', income: income, expense: totalExpense },
            ]);

        } catch (error) {
            console.error("Error calculating analytics:", error);
        } finally {
            setLoading(false);
        }
    }

    // Helper to format Rupees
    const formatRs = (amount: number) => {
        return 'Rs. ' + amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    return (
        <div className="p-8 space-y-8 min-h-screen bg-background-content text-white">
            <h2 className="text-3xl font-bold">Financial Analytics</h2>

            {/* 1. Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-charcoal-card border-white/5 p-6 flex items-center gap-4">
                    <div className="p-4 rounded-full bg-emerald-500/10 text-emerald-500">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-text-muted text-sm">Total Income</p>
                        {/* UPDATED: Currency */}
                        <h3 className="text-2xl font-bold text-white">{formatRs(totals.income)}</h3>
                    </div>
                </Card>
                <Card className="bg-charcoal-card border-white/5 p-6 flex items-center gap-4">
                    <div className="p-4 rounded-full bg-red-500/10 text-red-500">
                        <TrendingDown size={24} />
                    </div>
                    <div>
                        <p className="text-text-muted text-sm">Total Expenses</p>
                        {/* UPDATED: Currency */}
                        <h3 className="text-2xl font-bold text-white">{formatRs(totals.expense)}</h3>
                    </div>
                </Card>
                <Card className="bg-charcoal-card border-white/5 p-6 flex items-center gap-4">
                    <div className="p-4 rounded-full bg-blue-500/10 text-blue-500">
                        <DollarSign size={24} />
                    </div>
                    <div>
                        <p className="text-text-muted text-sm">Net Savings</p>
                        {/* UPDATED: Currency */}
                        <h3 className="text-2xl font-bold text-white">
                            {formatRs(totals.income - totals.expense)}
                        </h3>
                    </div>
                </Card>
            </div>

            {/* 2. Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* PIE CHART: Where is money going? */}
                <Card className="bg-charcoal-card border-white/5 p-6">
                    <CardHeader>
                        <CardTitle>Spending by Category</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        {categoryData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color || '#10B981'} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip
                                        contentStyle={{ backgroundColor: '#1c2e26', border: 'none', borderRadius: '8px' }}
                                        itemStyle={{ color: '#fff' }}
                                        formatter={(value: any) => formatRs(value)}
                                    />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-text-muted">
                                No expense data yet
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* BAR CHART: Income vs Expense */}
                <Card className="bg-charcoal-card border-white/5 p-6">
                    <CardHeader>
                        <CardTitle>Income vs Expenses</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyData}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                <XAxis dataKey="name" stroke="#888888" />
                                <YAxis stroke="#888888" />
                                <RechartsTooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ backgroundColor: '#1c2e26', border: 'none', borderRadius: '8px' }}
                                    formatter={(value: any) => formatRs(value)}
                                />
                                <Bar dataKey="income" fill="#10B981" radius={[4, 4, 0, 0]} name="Income" />
                                <Bar dataKey="expense" fill="#EF4444" radius={[4, 4, 0, 0]} name="Expense" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}