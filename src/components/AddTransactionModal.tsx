import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';

interface ModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
    transactionToEdit?: any; // If this exists, we are in "Edit Mode"
}

export default function AddTransactionModal({ isOpen, onOpenChange, onSuccess, transactionToEdit }: ModalProps) {
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);

    // Form State
    const [vendor, setVendor] = useState('');
    const [amount, setAmount] = useState('');
    const [categoryId, setCategoryId] = useState('');

    // 1. Fetch Categories when modal opens
    useEffect(() => {
        if (isOpen) {
            fetchCategories();

            // If editing, pre-fill the form!
            if (transactionToEdit) {
                setVendor(transactionToEdit.vendor);
                setAmount(transactionToEdit.amount);
                setCategoryId(transactionToEdit.category_id);
            } else {
                // If adding, clear the form
                setVendor('');
                setAmount('');
                setCategoryId('');
            }
        }
    }, [isOpen, transactionToEdit]);

    async function fetchCategories() {
        const { data } = await supabase.from('categories').select('id, name');
        if (data) setCategories(data);
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Not logged in");

            const payload = {
                user_id: user.id,
                vendor,
                amount: parseFloat(amount),
                category_id: categoryId,
                date: new Date().toISOString(), // Keep date current for now (or add date picker later)
                status: 'completed'
            };

            let error;

            if (transactionToEdit) {
                // UPDATE existing
                const { error: updateError } = await supabase
                    .from('transactions')
                    .update(payload)
                    .eq('id', transactionToEdit.id);
                error = updateError;
            } else {
                // INSERT new
                const { error: insertError } = await supabase
                    .from('transactions')
                    .insert(payload);
                error = insertError;
            }

            if (error) throw error;

            onOpenChange(false);
            onSuccess(); // Refresh the list

        } catch (error: any) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#1c2e26] text-white p-6 rounded-2xl w-full max-w-md shadow-2xl border border-white/10 z-50">

                    <div className="flex justify-between items-center mb-6">
                        <Dialog.Title className="text-xl font-bold">
                            {transactionToEdit ? 'Edit Transaction' : 'New Transaction'}
                        </Dialog.Title>
                        <Dialog.Close asChild>
                            <button className="text-gray-400 hover:text-white">
                                <X size={20} />
                            </button>
                        </Dialog.Close>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#92c9b7] uppercase tracking-wider">Vendor</label>
                            <input
                                required
                                value={vendor}
                                onChange={e => setVendor(e.target.value)}
                                className="w-full bg-[#0a1410] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#92c9b7] uppercase tracking-wider">Amount</label>
                            <input
                                required
                                type="number"
                                step="0.01"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                className="w-full bg-[#0a1410] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                            />
                        </div>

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

                        <div className="pt-4">
                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary text-background-dark font-bold hover:bg-primary/90 h-12 text-lg"
                            >
                                {loading ? 'Saving...' : (transactionToEdit ? 'Update Transaction' : 'Add Transaction')}
                            </Button>
                        </div>
                    </form>

                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}