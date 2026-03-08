import { useState, useEffect } from 'react';
import client from '../api/client';
import SummaryCards from '../components/SummaryCards';
import CategoryPieChart from '../components/CategoryPieChart';
import MonthlyBarChart from '../components/MonthlyBarChart';
import BudgetCard from '../components/BudgetCard';
import EmptyState from '../components/EmptyState';
import { DashboardSkeleton } from '../components/Skeleton';
import { formatCurrency, formatDate } from '../utils/formatters';
import { ReceiptText } from 'lucide-react';
import Icon from '../components/Icon';

export default function Dashboard() {
    const [data, setData] = useState(null);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([fetchDashboard(), fetchCategories()]).finally(() => setLoading(false));
    }, []);

    const fetchDashboard = async () => {
        try { const res = await client.get('/dashboard/summary'); setData(res.data); }
        catch (err) { console.error(err); }
    };

    const fetchCategories = async () => {
        try { const res = await client.get('/categories/'); setCategories(res.data); }
        catch (err) { console.error(err); }
    };

    const getCategoryIcon = (categoryName) => {
        const cat = categories.find(c => c.name === categoryName);
        return cat ? cat.icon : 'HelpCircle';
    };

    if (loading) return <DashboardSkeleton />;

    return (
        <div className="animate-[fadeIn_0.3s_ease_forwards] max-w-5xl mx-auto">
            <h1 className="text-2xl font-semibold text-gray-800 tracking-tight mb-8">Dashboard</h1>

            <SummaryCards data={data} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)]">
                    <h3 className="text-[13px] font-semibold text-slate-500 uppercase tracking-wide mb-4">Category breakdown</h3>
                    <CategoryPieChart data={data?.category_breakdown?.map(c => ({ ...c, icon: getCategoryIcon(c.category) }))} />
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)]">
                    <h3 className="text-[13px] font-semibold text-slate-500 uppercase tracking-wide mb-4">Monthly trend</h3>
                    <MonthlyBarChart data={data?.monthly_trend} />
                </div>
            </div>

            {data?.budget_alerts?.length > 0 && (
                <div className="mt-6">
                    <h3 className="text-[13px] font-semibold text-slate-500 uppercase tracking-wide mb-3">Budget alerts</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {data.budget_alerts.map((a, i) => <BudgetCard key={i} budget={a} />)}
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)] mt-6">
                <h3 className="text-[13px] font-semibold text-slate-500 uppercase tracking-wide mb-4">Recent transactions</h3>
                {data?.recent_transactions?.length > 0 ? (
                    <div className="overflow-x-auto -mx-6">
                        <table className="w-full text-[13px]">
                            <thead className="border-b border-gray-200 text-left">
                                <tr>
                                    <th className="min-w-[120px] px-6 py-4 font-medium text-slate-400 text-[12px] uppercase tracking-wider">Date</th>
                                    <th className="min-w-[150px] px-6 py-4 font-medium text-slate-400 text-[12px] uppercase tracking-wider">Category</th>
                                    <th className="min-w-[120px] px-6 py-4 font-medium text-slate-400 text-[12px] uppercase tracking-wider">Description</th>
                                    <th className="px-6 py-4 text-right font-medium text-slate-400 text-[12px] uppercase tracking-wider">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.recent_transactions.map((t) => (
                                    <tr key={t.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 text-slate-500">{formatDate(t.date)}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-600">
                                                <Icon name={getCategoryIcon(t.category)} size={14} strokeWidth={2} />
                                                {t.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500">{t.description || '—'}</td>
                                        <td className="px-6 py-4 text-right font-semibold tabular-nums text-gray-800">{formatCurrency(t.amount)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState icon={<ReceiptText size={40} strokeWidth={1.5} className="text-slate-700 mb-4 drop-shadow-sm opacity-50" />} title="No transactions" description="Add your first expense to get started" />
                )}
            </div>
        </div>
    );
}
