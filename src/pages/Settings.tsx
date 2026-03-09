import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Lock, Shield, Save, Loader2, Camera, UploadCloud } from "lucide-react";

export default function Settings() {
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

    // Form States
    const [fullName, setFullName] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // File Input Ref
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        getProfile();
    }, []);

    async function getProfile() {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            setUser(user);
            if (user.user_metadata?.full_name) setFullName(user.user_metadata.full_name);
            if (user.user_metadata?.avatar_url) setAvatarUrl(user.user_metadata.avatar_url);
        }
    }

    // 1. Handle Image Upload
    async function handleAvatarUpload(event: React.ChangeEvent<HTMLInputElement>) {
        try {
            setUploading(true);
            setMsg(null);

            if (!event.target.files || event.target.files.length === 0) {
                throw new Error('You must select an image to upload.');
            }

            const file = event.target.files[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const filePath = `${user.id}/${fileName}`;

            // A. Upload to Supabase Storage
            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            // B. Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath);

            // C. Update User Profile with new URL
            const { error: updateError } = await supabase.auth.updateUser({
                data: { avatar_url: publicUrl }
            });

            if (updateError) throw updateError;

            setAvatarUrl(publicUrl);
            setMsg({ type: 'success', text: "Profile picture updated!" });

            // Force a reload of the user session so Header updates immediately
            await supabase.auth.refreshSession();

        } catch (error: any) {
            setMsg({ type: 'error', text: error.message });
        } finally {
            setUploading(false);
        }
    }

    // 2. Update Profile Name
    async function handleUpdateProfile(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setMsg(null);

        try {
            const { error } = await supabase.auth.updateUser({
                data: { full_name: fullName }
            });

            if (error) throw error;
            setMsg({ type: 'success', text: "Profile updated successfully!" });
        } catch (error: any) {
            setMsg({ type: 'error', text: error.message });
        } finally {
            setLoading(false);
        }
    }

    // 3. Update Password
    async function handleUpdatePassword(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setMsg(null);

        if (password !== confirmPassword) {
            setMsg({ type: 'error', text: "Passwords do not match" });
            setLoading(false);
            return;
        }

        if (password.length < 6) {
            setMsg({ type: 'error', text: "Password must be at least 6 characters" });
            setLoading(false);
            return;
        }

        try {
            const { error } = await supabase.auth.updateUser({ password: password });
            if (error) throw error;
            setMsg({ type: 'success', text: "Password updated successfully!" });
            setPassword("");
            setConfirmPassword("");
        } catch (error: any) {
            setMsg({ type: 'error', text: error.message });
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-background-content p-8 text-white max-w-4xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold">Settings & Security</h1>

            {/* MESSAGE ALERT */}
            {msg && (
                <div className={`p-4 rounded-lg flex items-center gap-2 ${msg.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                    {msg.type === 'success' ? <Shield size={18} /> : <Lock size={18} />}
                    <p className="font-bold">{msg.text}</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* 1. PROFILE CARD */}
                <Card className="bg-charcoal-card border-white/5 p-6">
                    <CardHeader className="px-0 pt-0">
                        <CardTitle className="flex items-center gap-2 text-xl">
                            <User className="text-primary" /> Profile Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-0 space-y-6">

                        {/* AVATAR UPLOADER */}
                        <div className="flex items-center gap-4">
                            <div
                                className="w-20 h-20 rounded-full bg-black/40 border-2 border-dashed border-white/20 flex items-center justify-center overflow-hidden relative group cursor-pointer"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {avatarUrl ? (
                                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                    <User className="text-text-muted" size={32} />
                                )}

                                {/* Overlay on Hover */}
                                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    {uploading ? <Loader2 className="animate-spin text-white" /> : <Camera className="text-white" size={20} />}
                                    <span className="text-[10px] font-bold mt-1 text-white">CHANGE</span>
                                </div>
                            </div>

                            <div className="flex-1">
                                <h3 className="font-bold text-sm">Profile Picture</h3>
                                <p className="text-xs text-text-muted mb-3">Click the image to upload a new photo.</p>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-white/10 text-xs h-8 gap-2"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={uploading}
                                >
                                    <UploadCloud size={14} /> {uploading ? 'Uploading...' : 'Upload Image'}
                                </Button>
                                {/* Hidden File Input */}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleAvatarUpload}
                                    accept="image/*"
                                    className="hidden"
                                />
                            </div>
                        </div>

                        <div className="border-t border-white/5" />

                        <form onSubmit={handleUpdateProfile} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-text-muted uppercase">Email Address</label>
                                <input
                                    disabled
                                    value={user?.email || ''}
                                    className="w-full bg-black/20 border border-white/5 rounded-lg p-3 text-text-muted cursor-not-allowed"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-text-muted uppercase">Display Name</label>
                                <input
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Enter your name"
                                    className="w-full bg-[#0a1410] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                />
                            </div>

                            <Button disabled={loading} type="submit" className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 border border-emerald-500/50">
                                {loading ? <Loader2 className="animate-spin" /> : <><Save size={16} className="mr-2" /> Update Profile</>}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* 2. SECURITY CARD */}
                <Card className="bg-charcoal-card border-white/5 p-6 h-fit">
                    <CardHeader className="px-0 pt-0">
                        <CardTitle className="flex items-center gap-2 text-xl">
                            <Lock className="text-primary" /> Change Password
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-0 space-y-4">
                        <form onSubmit={handleUpdatePassword} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-text-muted uppercase">New Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-[#0a1410] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-text-muted uppercase">Confirm Password</label>
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-[#0a1410] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                />
                            </div>

                            <Button disabled={loading} type="submit" className="w-full bg-primary text-black font-bold hover:bg-primary/90">
                                {loading ? <Loader2 className="animate-spin" /> : "Update Password"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

            </div>
        </div>
    );
}