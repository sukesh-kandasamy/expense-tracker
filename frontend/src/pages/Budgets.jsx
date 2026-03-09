import { useState, useEffect } from 'react';
import client from '../api/client';
import toast from 'react-hot-toast';
import BudgetCard from '../components/BudgetCard';
import EmptyState from '../components/EmptyState';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { getCurrentMonth, getCurrencySymbol } from '../utils/formatters';
import { Plus, WalletCards } from 'lucide-react';

export default function Budgets() {
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [month, setMonth] = useState(getCurrentMonth());
    const [form, setForm] = useState({ category: 'overall', month: getCurrentMonth(), limit: '' });

    // Deletion Modal State
    const [deleteId, setDeleteId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => { fetchCategories(); }, []);
    useEffect(() => { fetchBudgets(); }, [month]);

    const fetchCategories = async () => {
        try { const res = await client.get('/categories/'); setCategories(res.data); } catch { }
    };

    const fetchBudgets = async () => {
        setLoading(true);
        try { const res = await client.get('/budgets/', { params: { month } }); setBudgets(res.data); }
        catch { toast.error('Failed to load'); }
        finally { setLoading(false); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.limit || parseFloat(form.limit) <= 0) { toast.error('Enter a valid limit'); return; }
        try { await client.post('/budgets/', { ...form, limit: parseFloat(form.limit) }); toast.success('Budget set!'); setForm({ category: 'overall', month: getCurrentMonth(), limit: '' }); setShowForm(false); fetchBudgets(); }
        catch { toast.error('Failed'); }
    };

    const requestDelete = (id) => setDeleteId(id);

    const performDelete = async () => {
        if (!deleteId) return;
        setIsDeleting(true);
        try {
            await client.delete(`/budgets/${deleteId}`);
            toast.success('Deleted');
            fetchBudgets();
            setDeleteId(null);
        } catch {
            toast.error('Failed to delete budget');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="animate-[fadeIn_0.3s_ease_forwards]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-[22px] font-bold text-gray-800">Budgets</h1>
                    <p className="text-sm text-slate-400 mt-0.5">Track spending limits</p>
                </div>
                <div className="flex gap-3 items-center">
                    <input type="month" max={getCurrentMonth()} className="px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400 w-[150px] text-[13px]" value={month} onChange={(e) => setMonth(e.target.value)} />
                    <button className="whitespace-nowrap inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-5 py-2.5 transition-all active:scale-95 bg-blue-600 text-white hover:bg-blue-700 shadow-sm" onClick={() => setShowForm(!showForm)}><Plus size={18} strokeWidth={2} /> Set budget</button>
                </div>
            </div>

            {showForm && (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)] mb-5 max-w-[440px] animate-[fadeIn_0.3s_ease_forwards]">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-[11px] font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Category</label>
                                <select className="w-full px-3 py-2.5 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                                    <option value="overall">Overall</option>
                                    {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[11px] font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Month</label>
                                <input type="month" max={getCurrentMonth()} className="w-full pl-3 pr-1 py-2.5 bg-transparent border-[1.5px] border-gray-200 rounded-md text-[13px] text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-[11px] font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Limit ({getCurrencySymbol()})</label>
                                <input type="number" step="0.01" className="w-full px-3 py-2.5 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" placeholder="500" value={form.limit} onChange={(e) => setForm({ ...form, limit: e.target.value })} />
                            </div>
                        </div>
                        <div className="flex gap-2 pt-2">
                            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-md font-medium px-3 py-1.5 text-xs transition-all active:scale-95 bg-blue-600 text-white hover:bg-blue-700 shadow-sm">Save</button>
                            <button type="button" className="inline-flex items-center justify-center gap-2 rounded-md font-medium px-3 py-1.5 text-xs transition-all active:scale-95 bg-transparent text-slate-500 hover:bg-slate-100" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {loading ? (
                <div className="flex justify-center py-16"><div className="inline-block w-4 h-4 rounded-full border-2 border-gray-200 border-t-blue-600 animate-spin" /></div>
            ) : budgets.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)]"><EmptyState icon={<WalletCards size={40} strokeWidth={1.5} className="text-slate-700 mb-4 drop-shadow-sm opacity-50" />} title="No budgets" description="Set a budget to start tracking limits" /></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {budgets.map((b) => <BudgetCard key={b._id || b.id} budget={b} onDelete={requestDelete} />)}
                </div>
            )}

            <DeleteConfirmModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={performDelete}
                isLoading={isDeleting}
                title="Delete Budget?"
                description="Are you sure you want to delete this budget limit? This action cannot be undone."
            />
        </div>
    );
}
