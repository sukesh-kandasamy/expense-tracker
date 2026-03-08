import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { PieChart } from 'lucide-react';
import EmptyState from './EmptyState';
import Icon from './Icon';
import { formatCurrency } from '../utils/formatters';

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = ['#007550', '#6577f3', '#8fd0ef', '#0fadcf', '#333a48', '#8a99af', '#e2e8f0', '#94a3b8'];

export default function CategoryPieChart({ data }) {
    if (!data || data.length === 0) return <EmptyState icon={<PieChart size={40} strokeWidth={1.5} className="text-slate-700 mb-4 drop-shadow-sm opacity-50" />} title="No data" description="Add expenses to see your breakdown" />;

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 w-full">
            <div className="relative h-[220px] w-[220px] shrink-0">
                <Pie
                    data={{
                        labels: data.map((d) => d.category),
                        datasets: [{ data: data.map((d) => d.total), backgroundColor: data.map((_, i) => COLORS[i % COLORS.length]), borderWidth: 0, hoverOffset: 4 }],
                    }}
                    options={{
                        responsive: true, maintainAspectRatio: false,
                        plugins: {
                            legend: { display: false },
                            tooltip: { backgroundColor: '#1c2434', titleColor: '#fff', bodyColor: '#8a99af', borderWidth: 0, cornerRadius: 5, padding: 12, callbacks: { label: (c) => ` ₹${c.parsed.toFixed(2)}` } },
                        },
                    }}
                />
            </div>

            <div className="flex-1 w-full max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                <div className="flex flex-col gap-3">
                    {data.map((d, i) => (
                        <div key={d.category} className="flex items-center justify-between group">
                            <div className="flex items-center gap-2.5">
                                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 transition-colors group-hover:text-gray-800">
                                    <Icon name={d.icon || 'HelpCircle'} size={14} strokeWidth={2} className="text-slate-400 group-hover:text-blue-600 transition-colors" />
                                    {d.category}
                                </span>
                            </div>
                            <span className="text-[13px] font-semibold text-gray-800 tabular-nums">
                                {formatCurrency(d.total)}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
