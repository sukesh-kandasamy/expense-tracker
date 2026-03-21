import { useState, useEffect } from 'react';
import client from '../api/client';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate, getCurrencySymbol } from '../utils/formatters';
import { Trash2, Filter, ReceiptText, Edit2, X, Loader2 } from 'lucide-react';
import { TableSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import Icon from '../components/Icon';



export default function Transactions() {
    const [expenses, setExpenses] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState([]);
    const [sortBy, setSortBy] = useState('date');
    const [sortOrder, setSortOrder] = useState('desc');
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({ category: '', date_from: '', date_to: '', payment_method: '' });

    // Deletion Modal State
    const [deleteId, setDeleteId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Bulk Deletion State
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [isBulkDeleting, setIsBulkDeleting] = useState(false);
    const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);

    // Editing Modal State
    const [editingExpense, setEditingExpense] = useState(null);
    const [editForm, setEditForm] = useState({ amount: '', category: '', date: '', description: '', payment_method: 'Cash' });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => { fetchCategories(); }, []);
    useEffect(() => { fetchExpenses(); }, [page, sortBy, sortOrder, filters]);

    const fetchCategories = async () => {
        try { const res = await client.get('/categories/'); setCategories(res.data); } catch { }
    };

    const fetchExpenses = async () => {
        setLoading(true);
        try {
            const params = { page, limit: 10, sort_by: sortBy, sort_order: sortOrder };
            Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
            const res = await client.get('/expenses/', { params });
            setExpenses(res.data.expenses); setTotal(res.data.total); setPages(res.data.pages);
        } catch { toast.error('Failed to load'); }
        finally { setLoading(false); }
    };

    const requestDelete = (id) => setDeleteId(id);

    const performDelete = async () => {
        if (!deleteId) return;
        setIsDeleting(true);
        try {
            await client.delete(`/expenses/${deleteId}`);
            toast.success('Deleted');
            fetchExpenses();
            setDeleteId(null);
        } catch {
            toast.error('Failed to delete expense');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleEditSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await client.put(`/expenses/${editingExpense.id}`, {
                ...editForm,
                amount: parseFloat(editForm.amount)
            });
            toast.success('Expense updated!');
            setEditingExpense(null);
            fetchExpenses(); // Refresh table
        } catch {
            toast.error('Failed to update expense');
        } finally {
            setIsSaving(false);
        }
    };

    const toggleSelectAll = (e) => {
        if (e.target.checked) setSelectedIds(new Set(expenses.map(exp => exp.id)));
        else setSelectedIds(new Set());
    };

    const toggleSelect = (id) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedIds(newSet);
    };

    const performBulkDelete = async () => {
        setIsBulkDeleting(true);
        try {
            await client.post('/expenses/bulk-delete', {
                expense_ids: Array.from(selectedIds)
            });
            toast.success(`${selectedIds.size} transactions deleted`);
            setSelectedIds(new Set());
            setShowBulkDeleteModal(false);
            fetchExpenses();
        } catch {
            toast.error('Failed to delete transactions');
        } finally {
            setIsBulkDeleting(false);
        }
    };

    const handleSort = (col) => {
        if (sortBy === col) setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
        else { setSortBy(col); setSortOrder('desc'); }
        setPage(1);
    };

    const getCategoryIcon = (categoryName) => {
        const cat = categories.find(c => c.name === categoryName);
        return cat ? cat.icon : 'HelpCircle';
    };

    const handleFilter = (e) => { setFilters({ ...filters, [e.target.name]: e.target.value }); setPage(1); };
    const arrow = (col) => sortBy !== col ? '' : sortOrder === 'desc' ? ' ↓' : ' ↑';

    return (
        <div className="animate-[fadeIn_0.3s_ease_forwards]">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-[22px] font-bold text-gray-800">Transactions</h1>
                    <p className="text-sm text-slate-400 mt-0.5">{total} total</p>
                </div>
                <div className="flex items-center gap-3">
                    {selectedIds.size > 0 && (
                        <button 
                            onClick={() => setShowBulkDeleteModal(true)}
                            className="inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-5 py-2.5 transition-all active:scale-95 bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 shadow-sm text-[13px]"
                        >
                            <Trash2 size={16} strokeWidth={2} /> 
                            Delete Selected ({selectedIds.size})
                        </button>
                    )}
                    <button className="inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-5 py-2.5 transition-all active:scale-95 bg-white text-gray-800 border border-gray-200 hover:bg-slate-50 shadow-sm text-[13px]" onClick={() => setShowFilters(!showFilters)}>
                        <Filter size={16} strokeWidth={2} /> Filters
                    </button>
                </div>
            </div>

            {showFilters && (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)] mb-4 animate-[fadeIn_0.3s_ease_forwards]">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1 uppercase tracking-wide">Category</label>
                            <select name="category" className="w-full px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" value={filters.category} onChange={handleFilter}>
                                <option value="">All</option>
                                {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1 uppercase tracking-wide">From</label>
                            <input name="date_from" type="date" className="w-full px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" value={filters.date_from} onChange={handleFilter} />
                        </div>
                        <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1 uppercase tracking-wide">To</label>
                            <input name="date_to" type="date" className="w-full px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" value={filters.date_to} onChange={handleFilter} />
                        </div>
                        <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1 uppercase tracking-wide">Payment</label>
                            <select name="payment_method" className="w-full px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" value={filters.payment_method} onChange={handleFilter}>
                                <option value="">All</option>
                                {['Cash', 'Credit Card', 'Debit Card', 'UPI', 'Bank Transfer'].map((m) => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                    </div>
                </div>
            )}

            {loading ? <TableSkeleton rows={6} cols={5} /> : expenses.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)]"><EmptyState icon={<ReceiptText size={40} strokeWidth={1.5} className="text-slate-700 mb-4 drop-shadow-sm opacity-50" />} title="No transactions" description="Try adjusting filters or add a new expense" /></div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)] !p-0 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-[13px]">
                            <thead className="border-b border-gray-200 text-left">
                                <tr>
                                    <th className="w-12 px-5 py-4">
                                        <input 
                                            type="checkbox" 
                                            className="rounded border-gray-300 text-brand focus:ring-brand cursor-pointer"
                                            checked={expenses.length > 0 && selectedIds.size === expenses.length}
                                            onChange={toggleSelectAll}
                                        />
                                    </th>
                                    {[{ col: 'date', label: 'Date' }, { col: 'category', label: 'Category' }, { col: null, label: 'Description' }, { col: null, label: 'Payment' }, { col: 'amount', label: 'Amount' }].map(({ col, label }) => (
                                        <th key={label}
                                            className={`px-5 py-4 font-medium text-slate-400 text-[12px] uppercase tracking-wider ${col ? 'cursor-pointer select-none hover:text-slate-500' : ''} ${label === 'Amount' ? 'text-right' : ''}`}
                                            onClick={col ? () => handleSort(col) : undefined}>
                                            {label}{col ? arrow(col) : ''}
                                        </th>
                                    ))}
                                    <th className="w-10 px-5 py-4" />
                                </tr>
                            </thead>
                            <tbody>
                                {expenses.map((e) => (
                                    <tr key={e.id} className={`border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors group ${selectedIds.has(e.id) ? 'bg-slate-50' : ''}`}>
                                        <td className="px-5 py-4">
                                            <input 
                                                type="checkbox" 
                                                className="rounded border-gray-300 text-brand focus:ring-brand cursor-pointer"
                                                checked={selectedIds.has(e.id)}
                                                onChange={() => toggleSelect(e.id)}
                                            />
                                        </td>
                                        <td className="px-5 py-4 text-slate-500">{formatDate(e.date)}</td>
                                        <td className="px-5 py-4">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-600">
                                                <Icon name={getCategoryIcon(e.category)} size={14} strokeWidth={2} />
                                                {e.category}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-slate-500 max-w-[180px] truncate">{e.description || '—'}</td>
                                        <td className="px-5 py-4 text-slate-400 text-[12px]">{e.payment_method}</td>
                                        <td className="px-5 py-4 text-right font-semibold tabular-nums text-gray-800">{formatCurrency(e.amount)}</td>
                                        <td className="px-3 py-4">
                                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    className="p-1.5 rounded text-slate-400 hover:text-brand hover:bg-green-50 transition-colors"
                                                    onClick={() => {
                                                        setEditingExpense(e);
                                                        setEditForm({
                                                            amount: e.amount,
                                                            category: e.category,
                                                            date: e.date,
                                                            description: e.description,
                                                            payment_method: e.payment_method || 'Cash'
                                                        });
                                                    }}
                                                    title="Edit"
                                                >
                                                    <Edit2 size={16} strokeWidth={2} />
                                                </button>
                                                <button
                                                    className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                                    onClick={() => requestDelete(e.id)}
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} strokeWidth={2} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {pages > 1 && (
                        <div className="flex items-center justify-center gap-2 py-3 border-t border-slate-100">
                            <button className="inline-flex items-center justify-center gap-2 rounded-md font-medium px-3 py-1.5 text-xs transition-all active:scale-95 bg-transparent text-slate-500 hover:bg-slate-100" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                            <span className="text-[12px] text-slate-400 px-2">{page} of {pages}</span>
                            <button className="inline-flex items-center justify-center gap-2 rounded-md font-medium px-3 py-1.5 text-xs transition-all active:scale-95 bg-transparent text-slate-500 hover:bg-slate-100" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
                        </div>
                    )}
                </div>
            )}

            <DeleteConfirmModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={performDelete}
                isLoading={isDeleting}
                title="Delete Transaction?"
                description="Are you sure you want to delete this expense transaction? This action cannot be undone."
            />
            
            <DeleteConfirmModal
                isOpen={showBulkDeleteModal}
                onClose={() => setShowBulkDeleteModal(false)}
                onConfirm={performBulkDelete}
                isLoading={isBulkDeleting}
                title="Delete Multiple Transactions?"
                description={`Are you sure you want to delete ${selectedIds.size} transactions? This action cannot be undone.`}
            />
            {/* Edit Modal */}
            {editingExpense && (
                <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-[90%] max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="bg-brand p-4 text-white flex justify-between items-center">
                            <h3 className="font-semibold text-[16px]">Edit Expense</h3>
                            <button
                                onClick={() => setEditingExpense(null)}
                                className="text-white/80 hover:text-white hover:bg-white/20 p-1.5 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6">
                            <form onSubmit={handleEditSave} className="flex flex-col gap-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[13px] font-medium text-slate-500">Amount</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <span className="text-slate-500 text-sm">{getCurrencySymbol()}</span>
                                            </div>
                                            <input type="number" required min="1" step="any" value={editForm.amount} onChange={e => setEditForm({ ...editForm, amount: e.target.value })} className="w-full pl-7 pr-3 py-2 border border-gray-200 rounded-md text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand/20" />
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[13px] font-medium text-slate-500">Category</label>
                                        <select required value={editForm.category} onChange={e => setEditForm({ ...editForm, category: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand/20">
                                            {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[13px] font-medium text-slate-500">Date</label>
                                        <input type="date" required value={editForm.date} onChange={e => setEditForm({ ...editForm, date: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand/20" />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[13px] font-medium text-slate-500">Payment</label>
                                        <select required value={editForm.payment_method} onChange={e => setEditForm({ ...editForm, payment_method: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand/20">
                                            {['Cash', 'Credit Card', 'Debit Card', 'UPI', 'Bank Transfer', 'Other'].map(m => <option key={m} value={m}>{m}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[13px] font-medium text-slate-500">Description</label>
                                    <input type="text" required value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand/20" />
                                </div>
                                <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
                                    <button type="button" onClick={() => setEditingExpense(null)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-md transition-colors">Cancel</button>
                                    <button type="submit" disabled={isSaving} className="px-4 py-2 text-sm font-medium text-white bg-brand hover:bg-dark rounded-md transition-colors flex items-center gap-2">
                                        {isSaving && <Loader2 size={14} className="animate-spin" />}
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
