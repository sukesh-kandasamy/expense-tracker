import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import toast from 'react-hot-toast';
import { getToday, getCurrencySymbol } from '../utils/formatters';
import { CheckCircle2 } from 'lucide-react';

const PAYMENT_METHODS = ['Cash', 'Credit Card', 'Debit Card', 'UPI', 'Bank Transfer', 'Other'];

export default function AddExpense() {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [form, setForm] = useState({ amount: '', category: '', date: getToday(), description: '', payment_method: 'Cash' });

    useEffect(() => { fetchCategories(); }, []);

    const fetchCategories = async () => {
        try {
            const res = await client.get('/categories/');
            setCategories(res.data);
            if (res.data.length > 0 && !form.category) setForm((p) => ({ ...p, category: res.data[0].name }));
        } catch (err) { console.error(err); }
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.amount || !form.category || !form.date || !form.payment_method || !form.description.trim()) {
            toast.error('Please fill all required fields');
            return;
        }
        if (parseFloat(form.amount) < 1) { toast.error('Amount must be at least 1'); return; }
        if (form.date > getToday()) { toast.error('Date cannot be in the future'); return; }
        setLoading(true);
        try {
            await client.post('/expenses/', { ...form, amount: parseFloat(form.amount) });
            setSuccess(true);
            setTimeout(() => navigate('/transactions'), 1200);
        } catch (err) { toast.error(err.response?.data?.detail || 'Failed'); setLoading(false); }
    };

    if (success) {
        return (
            <div className="flex flex-col items-center justify-center py-24 animate-[fadeIn_0.3s_ease_forwards]">
                <CheckCircle2 size={64} strokeWidth={1.5} className="text-brand animate-[checkmark_0.4s_cubic-bezier(0.4,0,0.2,1)_forwards] mb-4" />
                <h2 className="text-lg font-semibold text-gray-800">Expense added!</h2>
                <p className="text-sm text-slate-400 mt-1">Redirecting...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-[640px] animate-[fadeIn_0.3s_ease_forwards]">
                <div className="mb-8 text-center sm:text-left">
                    <h1 className="text-2xl font-semibold tracking-tight text-gray-800 mb-1">Add Expense</h1>
                    <p className="text-[14px] text-slate-400">Record a new transaction</p>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)] shadow-sm border border-gray-200 bg-white p-6 sm:p-8 rounded-xl">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        {/* Row 1: Amount & Category */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="amount" className="text-[13px] font-medium text-slate-500">Amount <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <span className="text-slate-500 font-medium">{getCurrencySymbol()}</span>
                                    </div>
                                    <input id="amount" name="amount" type="number" step="1" min="1" className="w-full pl-9 pr-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                        placeholder="0" value={form.amount} onChange={handleChange} autoFocus required />
                                </div>
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="category" className="text-[13px] font-medium text-slate-500">Category <span className="text-red-500">*</span></label>
                                <select id="category" name="category" className="w-full px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" value={form.category} onChange={handleChange} required>
                                    {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                                </select>
                            </div>
                        </div>

                        {/* Row 2: Date & Payment */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="date" className="text-[13px] font-medium text-slate-500">Date <span className="text-red-500">*</span></label>
                                <input id="date" name="date" type="date" max={getToday()} className="w-full px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" value={form.date} onChange={handleChange} required />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="payment_method" className="text-[13px] font-medium text-slate-500">Payment <span className="text-red-500">*</span></label>
                                <select id="payment_method" name="payment_method" className="w-full px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" value={form.payment_method} onChange={handleChange} required>
                                    {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                                </select>
                            </div>
                        </div>

                        {/* Row 3: Description (Full Width) */}
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="description" className="text-[13px] font-medium text-slate-500">Description <span className="text-red-500">*</span></label>
                            <input id="description" name="description" type="text" className="w-full px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400"
                                placeholder="What did you spend on?" value={form.description} onChange={handleChange} required />
                        </div>

                        {/* Row 4: Action Buttons */}
                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 mt-2">
                            <button type="button" className="inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-5 py-2.5 transition-all active:scale-95 bg-transparent text-slate-500 hover:bg-slate-100" onClick={() => navigate('/transactions')}>Cancel</button>
                            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-5 py-2.5 transition-all active:scale-95 bg-blue-600 text-white hover:bg-blue-700 shadow-sm" disabled={loading}>
                                {loading ? <span className="inline-block w-4 h-4 rounded-full border-2 border-gray-200 border-t-blue-600 animate-spin" /> : 'Save Expense'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
