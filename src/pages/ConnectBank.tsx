import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Lock, CheckCircle2, Loader2, Building2, Landmark } from "lucide-react";

// 1. ROBUST ICON COMPONENT
// This handles the logic: "Try Google Image -> If fails, show Colored Initials"
const BankIcon = ({ bank }: { bank: any }) => {
    const [imageError, setImageError] = useState(false);

    // If image failed, show the fallback (Colored Circle with Initials)
    if (imageError) {
        return (
            <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-lg ${bank.color}`}>
                {bank.initial}
            </div>
        );
    }

    // Otherwise, try showing the logo from Google
    return (
        <div className="w-14 h-14 rounded-full bg-white p-2 flex items-center justify-center overflow-hidden shadow-lg group-hover:scale-110 transition-transform">
            <img
                // We use Google's service now - it's much more reliable for SL banks
                src={`https://www.google.com/s2/favicons?domain=${bank.domain}&sz=128`}
                alt={bank.name}
                className="w-full h-full object-contain"
                onError={() => setImageError(true)} // If this fails, switch to fallback above
            />
        </div>
    );
};

export default function ConnectBank() {
    const navigate = useNavigate();
    const [status, setStatus] = useState<'selection' | 'connecting' | 'success'>('selection');
    const [selectedBank, setSelectedBank] = useState('');

    const banks = [
        { name: 'Commercial Bank', domain: 'combank.lk', color: 'bg-blue-600', initial: 'CB' },
        { name: 'Sampath Bank', domain: 'sampath.lk', color: 'bg-orange-600', initial: 'SB' },
        { name: 'Hatton National', domain: 'hnb.net', color: 'bg-yellow-600', initial: 'HNB' },
        { name: 'Bank of Ceylon', domain: 'boc.lk', color: 'bg-amber-500', initial: 'BOC' },
        { name: 'Peoples Bank', domain: 'peoplesbank.lk', color: 'bg-red-700', initial: 'PB' },
        { name: 'Nations Trust', domain: 'nationstrust.com', color: 'bg-blue-800', initial: 'NTB' },
    ];

    const handleConnect = (bankName: string) => {
        setSelectedBank(bankName);
        setStatus('connecting');
        setTimeout(() => setStatus('success'), 2000);
    };

    const handleFinish = () => {
        navigate('/dashboard');
    };

    return (
        <div className="min-h-screen bg-background-content p-8 flex flex-col items-center justify-center text-white">

            <div className="max-w-2xl w-full space-y-8">
                <div className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                        <Landmark size={32} />
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight">Connect your bank</h1>
                    <p className="text-text-muted text-lg max-w-lg mx-auto">
                        Link your Sri Lankan financial accounts to automatically sync transactions and track your net worth in real-time.
                    </p>
                </div>

                <Card className="bg-charcoal-card border-emerald-subtle/20 p-8 relative overflow-hidden min-h-[400px] flex flex-col justify-center">

                    {status === 'selection' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {banks.map((bank) => (
                                    <button
                                        key={bank.name}
                                        onClick={() => handleConnect(bank.name)}
                                        className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-primary/50 transition-all group"
                                    >
                                        {/* USE THE NEW COMPONENT HERE */}
                                        <BankIcon bank={bank} />

                                        <span className="font-medium text-sm text-center">{bank.name}</span>
                                    </button>
                                ))}
                            </div>
                            <div className="flex items-center justify-center gap-2 text-text-muted text-sm pt-4">
                                <Lock size={14} />
                                <span>End-to-end encryption used</span>
                            </div>
                        </div>
                    )}

                    {status === 'connecting' && (
                        <div className="flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in zoom-in duration-300">
                            <div className="relative">
                                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                                <Loader2 className="w-16 h-16 text-primary animate-spin relative z-10" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">Connecting to {selectedBank}...</h3>
                                <p className="text-text-muted">Verifying credentials with secure gateway.</p>
                            </div>
                        </div>
                    )}

                    {status === 'success' && (
                        <div className="flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in zoom-in duration-300">
                            <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-500 mb-2">
                                <CheckCircle2 size={40} />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold mb-2 text-white">Successfully Linked!</h3>
                                <p className="text-text-muted mb-8">
                                    Your {selectedBank} account is now connected. Transactions will begin syncing shortly.
                                </p>
                                <Button
                                    onClick={handleFinish}
                                    className="bg-primary text-black hover:bg-primary/90 font-bold px-8 h-12"
                                >
                                    Return to Dashboard
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>

                <div className="flex justify-center gap-8 text-text-muted opacity-50">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={16} />
                        <span className="text-xs font-bold uppercase tracking-wider">CBSL Regulated</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Building2 size={16} />
                        <span className="text-xs font-bold uppercase tracking-wider">Bank Grade Security</span>
                    </div>
                </div>
            </div>
        </div>
    );
}