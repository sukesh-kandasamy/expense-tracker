import { formatCurrency } from '../utils/formatters';

function barColor(pct) {
    if (pct >= 100) return '#ef4444'; // text-red-500
    if (pct >= 80) return '#f59e0b';  // text-amber-500
    return '#00ADB5';                 // tracking TailAdmin blue
}

export default function BudgetCard({ budget, onDelete }) {
    const color = barColor(budget.percentage);
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)]">
            <div className="flex justify-between items-start mb-3">
                <div>
                    <p className="text-sm font-medium text-gray-800 capitalize">{budget.category === 'overall' ? 'Overall' : budget.category}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{budget.month}</p>
                </div>
                {onDelete && <button className="inline-flex items-center justify-center gap-2 rounded-md font-medium px-3 py-1.5 text-xs transition-all active:scale-95 bg-transparent text-slate-500 hover:bg-slate-100 text-slate-400 hover:text-red-500-500" onClick={() => onDelete(budget._id || budget.id)}>Remove</button>}
            </div>

            <div className="flex justify-between text-[13px] mb-2">
                <span className="text-slate-500 font-medium">{formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}</span>
                <span className="font-semibold" style={{ color }}>{budget.percentage}%</span>
            </div>

            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(budget.percentage, 100)}%`, backgroundColor: color }} />
            </div>

            {budget.percentage >= 100 && <p className="mt-2 text-[11px] text-red-500 font-medium">Budget exceeded</p>}
            {budget.percentage >= 80 && budget.percentage < 100 && <p className="mt-2 text-[11px] text-amber-500 font-medium">Approaching limit</p>}
        </div>
    );
}
