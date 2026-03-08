import { formatCurrency } from '../utils/formatters';
import { TrendingUp, CalendarDays, WalletCards, ReceiptText } from 'lucide-react';

const cards = [
    { key: 'total', label: 'Total expenses', icon: <TrendingUp size={20} strokeWidth={1.5} /> },
    { key: 'monthly', label: 'This month', icon: <CalendarDays size={20} strokeWidth={1.5} /> },
    { key: 'topCategory', label: 'Top category', icon: <WalletCards size={20} strokeWidth={1.5} /> },
    { key: 'count', label: 'Transactions', icon: <ReceiptText size={20} strokeWidth={1.5} /> },
];

export default function SummaryCards({ data }) {
    const values = {
        total: formatCurrency(data?.total_expenses || 0),
        monthly: formatCurrency(data?.monthly_expenses || 0),
        topCategory: data?.category_breakdown?.[0]?.category || '—',
        count: data?.recent_transactions?.length?.toString() || '0',
    };

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {cards.map((c) => (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)] group" key={c.key}>
                    <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-blue-50 text-[#007550] mb-4 p-3 transition-colors group-hover:bg-[#3144c5] group-hover:text-white">
                        {c.icon}
                    </div>

                    <div className="mt-4 flex items-end justify-between">
                        <div>
                            <h4 className="text-title-md font-bold text-gray-800 tabular-nums text-2xl mb-0.5">
                                {values[c.key]}
                            </h4>
                            <span className="text-sm font-medium text-slate-400">{c.label}</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
