import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';

export default function AddBudgetModal({ onBudgetAdded }: { onBudgetAdded: () => void }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);

    // Form State
    const [amount, setAmount] = useState('');
    const [categoryId, setCategoryId] = useState('');

    useEffect(() => {
        if (open) fetchCategories();
    }, [open]);

    async function fetchCategories() {
        try {
            const { data, error } = await supabase.from('categories').select('id, name');
            if (error) throw error;
            if (data) setCategories(data);
        } catch (error) {
            console.error("Error fetching categories:", error);
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Not logged in");

            // FIX: Add "-01" to make it a valid full date for the database (YYYY-MM-DD)
            const currentMonth = new Date().toISOString().slice(0, 7) + '-01';

            const { error } = await supabase.from('budgets').insert({
                user_id: user.id,
                category_id: categoryId,
                limit_amount: parseFloat(amount),
                month: currentMonth,
                start_date: new Date().toISOString(),
            });

            if (error) throw error;

            setAmount('');
            setCategoryId('');
            setOpen(false);
            onBudgetAdded();

        } catch (error: any) {
            alert('Error creating budget: ' + error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
                <Button className="bg-primary text-black hover:bg-primary/90 font-bold">
                    + New Budget
                </Button>
            </Dialog.Trigger>

            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#1c2e26] text-white p-6 rounded-2xl w-full max-w-md shadow-2xl border border-white/10 z-50">

                    <div className="flex justify-between items-center mb-6">
                        <Dialog.Title className="text-xl font-bold">Set New Budget</Dialog.Title>
                        <Dialog.Close asChild>
                            <button className="text-gray-400 hover:text-white"><X size={20} /></button>
                        </Dialog.Close>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#92c9b7] uppercase tracking-wider">Category</label>
                            <select
                                required
                                value={categoryId}
                                onChange={e => setCategoryId(e.target.value)}
                                className="w-full bg-[#0a1410] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                            >
                                <option value="">Select a category</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#92c9b7] uppercase tracking-wider">Monthly Limit ($)</label>
                            <input
                                required
                                type="number"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                placeholder="500.00"
                                className="w-full bg-[#0a1410] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                            />
                        </div>

                        <div className="pt-4">
                            <Button type="submit" disabled={loading} className="w-full bg-primary text-black font-bold h-12">
                                {loading ? 'Saving...' : 'Set Budget'}
                            </Button>
                        </div>
                    </form>

                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}