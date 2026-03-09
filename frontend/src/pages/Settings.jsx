import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import toast from 'react-hot-toast';
import { User, Lock, Mail, Loader2, Save, Eye, EyeOff } from 'lucide-react';

export default function Settings() {
    const { user, updateUser } = useAuth();

    const [name, setName] = useState(user?.name || '');
    const [currency, setCurrency] = useState(user?.currency || 'USD');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (newPassword && newPassword !== confirmPassword) {
            toast.error("New passwords do not match.");
            return;
        }

        if (newPassword && !currentPassword) {
            toast.error("Current password is required to set a new password.");
            return;
        }

        setIsLoading(true);
        try {
            const updatePayload = {};
            if (name !== user.name) updatePayload.name = name;
            if (currency !== (user.currency || 'USD')) updatePayload.currency = currency;
            if (newPassword) {
                updatePayload.current_password = currentPassword;
                updatePayload.new_password = newPassword;
            }

            if (Object.keys(updatePayload).length === 0) {
                toast.success("No changes detected.");
                setIsLoading(false);
                return;
            }

            const response = await client.put('/auth/profile', updatePayload);

            // Sync React context
            updateUser({ name: response.data.name, currency: response.data.currency });

            toast.success("Profile updated successfully!");

            // Clear password fields on success
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');

        } catch (error) {
            toast.error(error.response?.data?.detail || "Failed to update profile.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-3xl animate-[fadeIn_0.3s_ease_forwards]">
            <div className="mb-8">
                <h1 className="text-2xl font-semibold text-gray-800 tracking-tight">Account Settings</h1>
                <p className="text-sm text-slate-400 mt-1">Manage your profile and security preferences.</p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6 sm:p-8">
                    <form onSubmit={handleSubmit} className="space-y-8">

                        {/* Profile Section */}
                        <div className="space-y-5">
                            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                <User className="text-brand" size={20} />
                                Personal Information
                            </h3>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-gray-700">Full Name</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <User size={16} className="text-slate-400" />
                                        </div>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all"
                                            placeholder="Your Name"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-gray-700">Email Address</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Mail size={16} className="text-slate-400" />
                                        </div>
                                        <input
                                            type="email"
                                            value={user?.email || ''}
                                            disabled
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-gray-200 rounded-lg text-sm text-slate-500 cursor-not-allowed"
                                        />
                                    </div>
                                    <p className="text-[11px] text-slate-400 mt-1 italic">Email cannot be changed.</p>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-gray-700">Preferred Currency</label>
                                    <select
                                        value={currency}
                                        onChange={(e) => setCurrency(e.target.value)}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all font-medium text-gray-700"
                                    >
                                        <option value="INR">₹ (INR)</option>
                                        <option value="USD">$ (USD)</option>
                                        <option value="EURO">€ (EURO)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <hr className="border-gray-100" />

                        {/* Security Section */}
                        <div className="space-y-5">
                            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                <Lock className="text-brand" size={20} />
                                Security Setup
                            </h3>
                            <p className="text-sm text-slate-500">Leave these blank if you do not want to change your password.</p>

                            <div className="space-y-4 max-w-md">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-gray-700">Current Password</label>
                                    <div className="relative">
                                        <input
                                            type={showCurrent ? "text" : "password"}
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all placeholder:text-slate-400"
                                            placeholder="••••••••"
                                        />
                                        <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors" onClick={() => setShowCurrent(!showCurrent)}>
                                            {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-gray-700">New Password</label>
                                        <div className="relative">
                                            <input
                                                type={showNew ? "text" : "password"}
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all placeholder:text-slate-400"
                                                placeholder="••••••••"
                                            />
                                            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors" onClick={() => setShowNew(!showNew)}>
                                                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-gray-700">Confirm New Password</label>
                                        <div className="relative">
                                            <input
                                                type={showConfirm ? "text" : "password"}
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all placeholder:text-slate-400"
                                                placeholder="••••••••"
                                            />
                                            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors" onClick={() => setShowConfirm(!showConfirm)}>
                                                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4 flex justify-end">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="inline-flex items-center justify-center gap-2 rounded-lg font-medium px-6 py-2.5 transition-all active:scale-95 bg-brand text-white hover:bg-dark shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save size={18} />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
}
