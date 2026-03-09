import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, Trash2, CheckCircle2, Clock, Plus, SearchX, Filter, Download } from "lucide-react";
import AddTransactionModal from "@/components/AddTransactionModal";

export default function Transactions() {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q');

    // Month Filter State (Defaults to current month)
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

    const [transactions, setTransactions] = useState<any[]>([]);
    const [selectedTx, setSelectedTx] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTx, setEditingTx] = useState<any>(null);

    useEffect(() => {
        fetchTransactions();
    }, [query, selectedMonth]);

    async function fetchTransactions() {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            let supabaseQuery = supabase
                .from('transactions')
                .select(`*, categories ( name, color, type, icon )`)
                .eq('user_id', user.id)
                .order('date', { ascending: false });

            // Apply Month Filter
            if (selectedMonth) {
                const startOfMonth = `${selectedMonth}-01`;
                const [year, month] = selectedMonth.split('-').map(Number);
                // Trick to get the last day of the month
                const endDate = new Date(year, month, 0).toISOString().split('T')[0];

                supabaseQuery = supabaseQuery.gte('date', startOfMonth).lte('date', endDate);
            }

            const { data, error } = await supabaseQuery;
            if (error) throw error;

            if (data) {
                let finalData = data;

                // Client-side text search
                if (query) {
                    const lowerQ = query.toLowerCase();
                    finalData = data.filter(tx =>
                        tx.vendor.toLowerCase().includes(lowerQ) ||
                        tx.categories?.name.toLowerCase().includes(lowerQ)
                    );
                }

                setTransactions(finalData);

                if (!selectedTx && finalData.length > 0) setSelectedTx(finalData[0]);
                else if (finalData.length === 0) setSelectedTx(null);
            }
        } catch (error) {
            console.error("Error loading transactions:", error);
        } finally {
            setLoading(false);
        }
    }

    // 1. NEW: EXPORT TO CSV FUNCTION
    const downloadCSV = () => {
        if (transactions.length === 0) return;

        // Define headers
        const headers = ["Date", "Vendor", "Category", "Type", "Amount (Rs)", "Status"];

        // Map data to rows
        const rows = transactions.map(tx => [
            tx.date,
            `"${tx.vendor}"`, // Wrap in quotes to handle commas in names
            `"${tx.categories?.name || 'Uncategorized'}"`,
            tx.categories?.type || 'expense',
            tx.amount,
            tx.status
        ]);

        // Combine headers and rows
        const csvContent = [
            headers.join(","),
            ...rows.map(row => row.join(","))
        ].join("\n");

        // Create a fake link and click it to download
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `transactions_${selectedMonth || 'all'}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    async function deleteTransaction(id: string) {
        if (!confirm("Are you sure?")) return;
        await supabase.from('transactions').delete().eq('id', id);
        fetchTransactions();
        setSelectedTx(null);
    }

    const handleAddNew = () => { setEditingTx(null); setIsModalOpen(true); };
    const handleEdit = () => { if (!selectedTx) return; setEditingTx(selectedTx); setIsModalOpen(true); };
    const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const formatRs = (amount: number) => 'Rs. ' + amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    return (
        <div className="flex-1 flex flex-col p-8 overflow-y-auto h-screen bg-background-content text-white">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div className="flex items-center gap-4">
                    <h2 className="text-2xl font-bold">Transaction History</h2>
                    {query && (
                        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-sm font-bold border border-emerald-500/20">
                            <span>Searching: "{query}"</span>
                            <button onClick={() => window.location.href = '/transactions'} className="hover:text-white"><SearchX size={14} /></button>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    {/* 2. NEW: DOWNLOAD BUTTON */}
                    <Button
                        variant="outline"
                        onClick={downloadCSV}
                        className="flex items-center gap-2 border-white/10 text-white hover:bg-white/5"
                        disabled={transactions.length === 0}
                    >
                        <Download size={18} /> <span className="hidden sm:inline">Export CSV</span>
                    </Button>

                    <Button onClick={handleAddNew} className="flex items-center gap-2 bg-primary text-black hover:bg-primary/90 font-bold">
                        <Plus size={18} /> New <span className="hidden sm:inline">Transaction</span>
                    </Button>
                </div>

                <AddTransactionModal isOpen={isModalOpen} onOpenChange={setIsModalOpen} onSuccess={fetchTransactions} transactionToEdit={editingTx} />
            </div>

            <div className="flex flex-wrap items-center gap-3 mb-6 bg-[#0a1b15] p-2 rounded-xl border border-white/5 w-fit">
                <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none">
                        <Calendar size={16} />
                    </div>
                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="bg-white/5 border border-white/10 text-white text-sm font-bold rounded-lg pl-10 pr-3 py-2 cursor-pointer focus:outline-none focus:border-emerald-500 hover:bg-white/10 transition-colors appearance-none"
                    />
                </div>
                <button
                    onClick={() => setSelectedMonth('')}
                    className={`text-xs font-bold px-3 py-2 rounded-lg transition-colors ${!selectedMonth ? 'bg-emerald-500 text-black' : 'text-text-muted hover:text-white hover:bg-white/5'}`}
                >
                    All Time
                </button>
            </div>

            <div className="flex gap-8 items-start">
                <div className="flex-1">
                    <Card className="bg-charcoal-card overflow-hidden border-emerald-subtle/20">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-black/20 border-white/5 hover:bg-black/20">
                                    <TableHead className="w-[120px] text-text-muted">Date</TableHead>
                                    <TableHead className="text-text-muted">Description</TableHead>
                                    <TableHead className="text-text-muted">Category</TableHead>
                                    <TableHead className="text-text-muted">Status</TableHead>
                                    <TableHead className="text-right text-text-muted">Amount</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow><TableCell colSpan={5} className="text-center py-8 text-text-muted">Loading...</TableCell></TableRow>
                                ) : transactions.length === 0 ? (
                                    <TableRow><TableCell colSpan={5} className="text-center py-12 text-text-muted flex flex-col items-center justify-center gap-2">
                                        <Filter size={32} className="opacity-20" />
                                        <p>No transactions found for this month.</p>
                                        <Button variant="link" onClick={() => setSelectedMonth('')} className="text-emerald-500">View All Time</Button>
                                    </TableCell></TableRow>
                                ) : (
                                    transactions.map((tx) => (
                                        <TableRow key={tx.id} className={`cursor-pointer border-white/5 hover:bg-white/5 transition-colors ${selectedTx?.id === tx.id ? 'bg-white/5' : ''}`} onClick={() => setSelectedTx(tx)}>
                                            <TableCell className="text-text-muted">{formatDate(tx.date)}</TableCell>
                                            <TableCell className="font-semibold">{tx.vendor}</TableCell>
                                            <TableCell>
                                                <span className="px-2.5 py-1 rounded-lg text-xs font-bold" style={{ backgroundColor: `${tx.categories?.color}20`, color: tx.categories?.color }}>
                                                    {tx.categories?.name}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1.5">
                                                    {tx.status === 'completed' ? <CheckCircle2 size={14} className="text-primary" /> : <Clock size={14} className="text-amber-500" />}
                                                    <span className="font-bold text-xs uppercase tracking-tight text-white">{tx.status}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className={`text-right font-bold ${tx.categories?.type === 'income' ? 'text-primary' : 'text-white'}`}>
                                                {tx.categories?.type === 'income' ? '+' : '-'}{formatRs(tx.amount).replace('Rs. ', '')}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </div>

                {selectedTx && (
                    <aside className="w-96 border border-emerald-subtle/20 bg-charcoal-nav rounded-2xl flex flex-col shrink-0 p-6 sticky top-6">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="font-bold text-lg">Transaction Details</h3>
                            <Button variant="ghost" size="icon" onClick={() => setSelectedTx(null)}>
                                <span className="material-symbols-outlined">close</span>
                            </Button>
                        </div>
                        <div className="text-center mb-8">
                            <div className="size-16 rounded-2xl mx-auto flex items-center justify-center mb-4" style={{ backgroundColor: `${selectedTx.categories?.color}20`, color: selectedTx.categories?.color }}>
                                <span className="material-symbols-outlined text-3xl">{selectedTx.categories?.icon || 'payments'}</span>
                            </div>
                            <h4 className="text-xl font-bold mb-1">{selectedTx.vendor}</h4>
                            <p className="text-text-muted text-sm">{formatDate(selectedTx.date)}</p>
                            <div className={`text-3xl font-black mt-4 ${selectedTx.categories?.type === 'income' ? 'text-primary' : 'text-white'}`}>
                                {selectedTx.categories?.type === 'income' ? '+' : '-'}{formatRs(selectedTx.amount)}
                            </div>
                        </div>
                        <div className="space-y-6">
                            <div className="bg-white/5 rounded-xl p-4 space-y-3 border border-white/5">
                                <div className="flex justify-between text-sm"><span className="text-text-muted">Status</span><span className="text-primary font-bold capitalize">{selectedTx.status}</span></div>
                                <div className="flex justify-between text-sm"><span className="text-text-muted">Category</span><span className="font-medium">{selectedTx.categories?.name}</span></div>
                            </div>
                            <div className="pt-4 flex gap-3">
                                <Button onClick={handleEdit} variant="outline" className="flex-1 border-white/10 hover:bg-white/5 text-white">Edit</Button>
                                <Button onClick={() => deleteTransaction(selectedTx.id)} variant="destructive" size="icon" className="bg-red-500/10 text-red-500 hover:bg-red-500/20 border-none"><Trash2 size={18} /></Button>
                            </div>
                        </div>
                    </aside>
                )}
            </div>
        </div>
    );
}