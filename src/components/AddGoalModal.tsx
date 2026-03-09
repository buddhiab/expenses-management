import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Target } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';

export default function AddGoalModal({ onGoalAdded }: { onGoalAdded: () => void }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    // Form State
    const [name, setName] = useState('');
    const [targetAmount, setTargetAmount] = useState('');
    const [savedAmount, setSavedAmount] = useState('0'); // Optional starting amount

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Not logged in");

            const { error } = await supabase.from('savings_goals').insert({
                user_id: user.id,
                name,
                target_amount: parseFloat(targetAmount),
                current_amount: parseFloat(savedAmount),
                // We'll set a default color/icon for now
                color: '#10B981',
                icon: 'savings'
            });

            if (error) throw error;

            // Reset and Close
            setName('');
            setTargetAmount('');
            setSavedAmount('0');
            setOpen(false);
            onGoalAdded(); // Refresh dashboard

        } catch (error: any) {
            alert('Error creating goal: ' + error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
                {/* This button style matches the "Create One" link on the dashboard */}
                <Button variant="link" className="text-primary text-xs font-bold">
                    + Create New Goal
                </Button>
            </Dialog.Trigger>

            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#1c2e26] text-white p-6 rounded-2xl w-full max-w-md shadow-2xl border border-white/10 z-50">

                    <div className="flex justify-between items-center mb-6">
                        <Dialog.Title className="text-xl font-bold flex items-center gap-2">
                            <Target className="text-primary" size={24} /> New Savings Goal
                        </Dialog.Title>
                        <Dialog.Close asChild>
                            <button className="text-gray-400 hover:text-white"><X size={20} /></button>
                        </Dialog.Close>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#92c9b7] uppercase tracking-wider">Goal Name</label>
                            <input
                                required
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="e.g. New Macbook, Japan Trip"
                                className="w-full bg-[#0a1410] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#92c9b7] uppercase tracking-wider">Target Amount ($)</label>
                            <input
                                required
                                type="number"
                                value={targetAmount}
                                onChange={e => setTargetAmount(e.target.value)}
                                placeholder="2000.00"
                                className="w-full bg-[#0a1410] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#92c9b7] uppercase tracking-wider">Already Saved ($)</label>
                            <input
                                type="number"
                                value={savedAmount}
                                onChange={e => setSavedAmount(e.target.value)}
                                placeholder="0.00"
                                className="w-full bg-[#0a1410] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                            />
                        </div>

                        <div className="pt-4">
                            <Button type="submit" disabled={loading} className="w-full bg-primary text-black font-bold h-12">
                                {loading ? 'Saving...' : 'Create Goal'}
                            </Button>
                        </div>
                    </form>

                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}