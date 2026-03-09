import { useState, useEffect } from 'react';
import client from '../api/client';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate, getCurrencySymbol } from '../utils/formatters';
import { Trash2, RotateCcw, ArchiveRestore, AlertCircle } from 'lucide-react';
import { TableSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import Icon from '../components/Icon';

export default function RecycleBin() {
    const [expenses, setExpenses] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState([]);

    // Modals
    const [restoreId, setRestoreId] = useState(null);
    const [isRestoring, setIsRestoring] = useState(false);

    const [deleteId, setDeleteId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => { fetchCategories(); }, []);
    useEffect(() => { fetchExpenses(); }, [page]);

    const fetchCategories = async () => {
        try { const res = await client.get('/categories/'); setCategories(res.data); } catch { }
    };

    const fetchExpenses = async () => {
        setLoading(true);
        try {
            const res = await client.get('/expenses/recycled', { params: { page, limit: 10 } });
            setExpenses(res.data.expenses); setTotal(res.data.total); setPages(res.data.pages);
        } catch { toast.error('Failed to load recycle bin'); }
        finally { setLoading(false); }
    };

    const requestRestore = (id) => setRestoreId(id);
    const requestDelete = (id) => setDeleteId(id);

    const performRestore = async () => {
        if (!restoreId) return;
        setIsRestoring(true);
        try {
            await client.put(`/expenses/${restoreId}/restore`);
            toast.success('Expense restored to active log');
            fetchExpenses();
            setRestoreId(null);
        } catch {
            toast.error('Failed to restore expense');
        } finally {
            setIsRestoring(false);
        }
    };

    const performDelete = async () => {
        if (!deleteId) return;
        setIsDeleting(true);
        try {
            await client.delete(`/expenses/${deleteId}/permanent`);
            toast.success('Permanently erased');
            fetchExpenses();
            setDeleteId(null);
        } catch {
            toast.error('Failed to delete expense globally');
        } finally {
            setIsDeleting(false);
        }
    };

    const getCategoryIcon = (categoryName) => {
        const cat = categories.find(c => c.name === categoryName);
        return cat ? cat.icon : 'HelpCircle';
    };

    return (
        <div className="animate-[fadeIn_0.3s_ease_forwards]">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-[22px] font-bold text-gray-800 flex items-center gap-2">
                        <ArchiveRestore className="text-red-500" size={24} />
                        Recycle Bin
                    </h1>
                    <p className="text-sm text-slate-400 mt-0.5">{total} items deleted</p>
                </div>
            </div>

            {loading ? <TableSkeleton rows={6} cols={5} /> : expenses.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)]"><EmptyState icon={<ArchiveRestore size={40} strokeWidth={1.5} className="text-slate-700 mb-4 drop-shadow-sm opacity-50" />} title="Recycle bin is empty" description="Deleted items will be temporarily stored here until permanently removed." /></div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)] !p-0 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-[13px]">
                            <thead className="border-b border-gray-200 text-left bg-red-50/30">
                                <tr>
                                    <th className="px-5 py-4 font-semibold text-red-800/60 text-[12px] uppercase tracking-wider">Deleted At</th>
                                    <th className="px-5 py-4 font-semibold text-red-800/60 text-[12px] uppercase tracking-wider">Date</th>
                                    <th className="px-5 py-4 font-semibold text-red-800/60 text-[12px] uppercase tracking-wider">Category</th>
                                    <th className="px-5 py-4 font-semibold text-red-800/60 text-[12px] uppercase tracking-wider">Description</th>
                                    <th className="px-5 py-4 font-semibold text-red-800/60 text-[12px] uppercase tracking-wider text-right">Amount</th>
                                    <th className="w-20 px-5 py-4" />
                                </tr>
                            </thead>
                            <tbody>
                                {expenses.map((e) => (
                                    <tr key={e.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors group">
                                        <td className="px-5 py-4 text-xs font-mono text-red-400">
                                            {new Date(e.deleted_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-5 py-4 text-slate-500">{formatDate(e.date)}</td>
                                        <td className="px-5 py-4">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600 grayscale opacity-80">
                                                <Icon name={getCategoryIcon(e.category)} size={14} strokeWidth={2} />
                                                {e.category}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-slate-500 max-w-[180px] truncate line-through opacity-70">{e.description || '—'}</td>
                                        <td className="px-5 py-4 text-right font-semibold tabular-nums text-slate-400 line-through decoration-slate-300">{formatCurrency(e.amount)}</td>
                                        <td className="px-3 py-4">
                                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    className="p-1.5 rounded text-slate-400 hover:text-green-600 hover:bg-green-50 transition-colors"
                                                    onClick={() => requestRestore(e.id)}
                                                    title="Restore to active transactions"
                                                >
                                                    <RotateCcw size={16} strokeWidth={2} />
                                                </button>
                                                <button
                                                    className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                    onClick={() => requestDelete(e.id)}
                                                    title="Permanently Delete"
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

            {/* Delete Modal */}
            <DeleteConfirmModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={performDelete}
                isLoading={isDeleting}
                title="Permanently Erase Transaction?"
                description="Are you sure you want to completely erase this transaction? This action cannot be undone and it will be deleted from the database forever."
            />

            {/* Restore Modal */}
            <DeleteConfirmModal
                isOpen={!!restoreId}
                onClose={() => setRestoreId(null)}
                onConfirm={performRestore}
                isLoading={isRestoring}
                title="Restore Transaction?"
                description="This will restore the transaction back to your active ledger and dashboard charts."
                icon={<RotateCcw className="text-green-500" size={24} />}
                buttonText="Restore"
                buttonColor="bg-green-600 hover:bg-green-700"
            />
        </div>
    );
}
