import { useState, useEffect } from 'react';
import client from '../api/client';
import toast from 'react-hot-toast';
import { Trash2, Plus } from 'lucide-react';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import Icon from '../components/Icon';

const AVAILABLE_ICONS = [
    'Box', 'Utensils', 'Car', 'Film', 'FileText', 'ShoppingBag',
    'HeartPulse', 'GraduationCap', 'Plane', 'ShoppingCart', 'Package',
    'Coffee', 'Home', 'Briefcase', 'Monitor', 'Gamepad', 'Tag', 'Landmark', 'Lightbulb'
];

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ name: '', icon: 'Box', color: '#007550' });

    // Deletion Modal State
    const [deleteId, setDeleteId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => { fetchCategories(); }, []);

    const fetchCategories = async () => {
        try { const res = await client.get('/categories/'); setCategories(res.data); }
        catch { toast.error('Failed to load'); }
        finally { setLoading(false); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) { toast.error('Name required'); return; }
        try { await client.post('/categories/', form); toast.success('Created!'); setForm({ name: '', icon: 'Box', color: '#007550' }); setShowForm(false); fetchCategories(); }
        catch { toast.error('Failed'); }
    };

    const requestDelete = (id) => setDeleteId(id);

    const performDelete = async () => {
        if (!deleteId) return;
        setIsDeleting(true);
        try {
            await client.delete(`/categories/${deleteId}`);
            toast.success('Deleted');
            fetchCategories();
            setDeleteId(null);
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Failed');
        } finally {
            setIsDeleting(false);
        }
    };

    if (loading) return <div className="flex justify-center py-16"><div className="inline-block w-4 h-4 rounded-full border-2 border-gray-200 border-t-blue-600 animate-spin" /></div>;

    return (
        <div className="animate-[fadeIn_0.3s_ease_forwards]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-800 tracking-tight">Categories</h1>
                    <p className="text-sm text-slate-400 mt-1">Manage expense categories</p>
                </div>
                <button className="inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-5 py-2.5 transition-all active:scale-95 bg-blue-600 text-white hover:bg-blue-700 shadow-sm" onClick={() => setShowForm(!showForm)}><Plus size={18} strokeWidth={2} /> Add Category</button>
            </div>

            {showForm && (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)] mb-5 max-w-[440px] animate-[fadeIn_0.3s_ease_forwards]">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-3 gap-3">
                            <div>
                                <label className="block text-[11px] font-medium text-slate-400 mb-1 uppercase tracking-wide">Name</label>
                                <input type="text" className="w-full px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" placeholder="Category" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
                            </div>
                            <div>
                                <label className="block text-[11px] font-medium text-slate-400 mb-1 uppercase tracking-wide">Icon</label>
                                <select className="w-full px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
                                    {AVAILABLE_ICONS.map(i => <option key={i} value={i}>{i}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[11px] font-medium text-slate-400 mb-1 uppercase tracking-wide">Color</label>
                                <input type="color" className="w-full px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400 h-[38px] !p-0.5" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-md font-medium px-3 py-1.5 text-xs transition-all active:scale-95 bg-blue-600 text-white hover:bg-blue-700 shadow-sm">Create</button>
                            <button type="button" className="inline-flex items-center justify-center gap-2 rounded-md font-medium px-3 py-1.5 text-xs transition-all active:scale-95 bg-transparent text-slate-500 hover:bg-slate-100" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((cat) => (
                    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)] group" key={cat.id}>
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded bg-slate-100 flex items-center justify-center shrink-0 transition-colors group-hover:bg-blue-50" style={{ color: cat.color }}>
                                    <Icon name={cat.icon} size={24} strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h4 className="text-title-sm font-semibold text-gray-800 mb-0.5">{cat.name}</h4>
                                    <span className="text-xs font-medium text-slate-400 px-2 py-0.5 bg-slate-100 rounded-full">{cat.is_default ? 'System' : 'Custom'}</span>
                                </div>
                            </div>
                            {!cat.is_default && (
                                <button className="p-1.5 rounded text-slate-400 opacity-0 group-hover:opacity-100 hover:text-red-500-500 hover:bg-red-50 transition-all" onClick={() => requestDelete(cat.id)}>
                                    <Trash2 size={18} strokeWidth={1.5} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <DeleteConfirmModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={performDelete}
                isLoading={isDeleting}
                title="Delete Category?"
                description="Are you sure you want to delete this category? This action cannot be undone."
            />
        </div>
    );
}
