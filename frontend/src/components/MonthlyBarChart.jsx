import { useState, useEffect, useRef } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { BarChart } from 'lucide-react';
import EmptyState from './EmptyState';
import client from '../api/client';
import { getCurrencySymbol } from '../utils/formatters';

const formatMonthLabel = (monthStr) => {
    if (!monthStr) return '';
    const [year, month] = monthStr.split('-');
    const date = new Date(year, month - 1, 1);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function MonthlyBarChart({ data: initialData }) {
    const [data, setData] = useState([]);
    const [skip, setSkip] = useState(6);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);

    const getDefaultStartDate = () => {
        const d = new Date();
        d.setMonth(d.getMonth() - 1);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    };

    const getDefaultEndDate = () => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    };

    const [startDate, setStartDate] = useState(getDefaultStartDate);
    const [endDate, setEndDate] = useState(getDefaultEndDate);

    const scrollRef = useRef(null);
    const prevScrollWidth = useRef(0);

    useEffect(() => {
        // Automatically apply the default date filter on component mount
        handleApplyFilter();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleScroll = async (e) => {
        if (e.target.scrollLeft <= 5 && hasMore && !loading) {
            setLoading(true);
            try {
                let url = `/dashboard/monthly-trend?skip=${skip}&limit=6`;
                if (startDate) url += `&start_date=${startDate}-01`;
                if (endDate) url += `&end_date=${endDate}-31`;

                const res = await client.get(url);

                if (res.data.length > 0) {
                    // Record width right before data mutation causes a re-render
                    prevScrollWidth.current = scrollRef.current.scrollWidth;
                    setData(prev => [...prev, ...res.data]);
                    setSkip(prev => prev + res.data.length);
                    setHasMore(res.data.length === 6);
                } else {
                    setHasMore(false);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
    };

    const handleApplyFilter = async (start = startDate, end = endDate) => {
        setLoading(true);
        try {
            let url = `/dashboard/monthly-trend?skip=0&limit=6`;
            if (start) url += `&start_date=${start}-01`;
            if (end) url += `&end_date=${end}-31`;
            const res = await client.get(url);
            setData(res.data);
            setSkip(res.data.length);
            setHasMore(res.data.length === 6);

            setTimeout(() => {
                if (scrollRef.current) {
                    scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
                }
            }, 100);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleClearFilter = () => {
        const defStart = getDefaultStartDate();
        const defEnd = getDefaultEndDate();
        setStartDate(defStart);
        setEndDate(defEnd);
        handleApplyFilter(defStart, defEnd);
    };

    useEffect(() => {
        // Wait for React to flush the DOM with the new canvas width
        const timeoutId = setTimeout(() => {
            if (scrollRef.current && prevScrollWidth.current > 0) {
                const newScrollWidth = scrollRef.current.scrollWidth;
                scrollRef.current.scrollLeft = newScrollWidth - prevScrollWidth.current;
                prevScrollWidth.current = 0;
            }
        }, 50);
        return () => clearTimeout(timeoutId);
    }, [data]);

    const sorted = [...(data || [])].reverse();
    const widthPixels = sorted.length * 50;

    return (
        <div className="flex flex-col w-full">
            <div className="flex items-center gap-2 mb-4 flex-wrap">
                <input type="month" value={startDate} onChange={(e) => { setStartDate(e.target.value); handleApplyFilter(e.target.value, endDate); }} className="px-2.5 py-1.5 border border-gray-200 rounded-md text-[13px] text-slate-600 bg-slate-50 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand/30 transition-shadow" title="Start Month" />
                <span className="text-slate-400 text-[13px]">to</span>
                <input type="month" value={endDate} onChange={(e) => { setEndDate(e.target.value); handleApplyFilter(startDate, e.target.value); }} className="px-2.5 py-1.5 border border-gray-200 rounded-md text-[13px] text-slate-600 bg-slate-50 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand/30 transition-shadow" title="End Month" />
                {(startDate !== getDefaultStartDate() || endDate !== getDefaultEndDate()) && <button onClick={handleClearFilter} disabled={loading} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[13px] rounded-md transition-colors font-medium ml-1">Clear</button>}
            </div>

            {(!data || data.length === 0) ? (
                <EmptyState icon={<BarChart size={40} strokeWidth={1.5} className="text-slate-700 mb-4 drop-shadow-sm opacity-50" />} title="No data" description="No trend data for this period" />
            ) : (
                <div ref={scrollRef} onScroll={handleScroll} className="w-full overflow-x-auto custom-scrollbar pb-2">
                    <div className="flex justify-end min-w-full w-max">
                        <div className="relative h-[240px]" style={{ width: Math.max(widthPixels, scrollRef.current?.clientWidth || 0) + 'px', minWidth: '100%' }}>
                            <Bar
                                data={{
                                    labels: sorted.map((d) => formatMonthLabel(d.month)),
                                    datasets: [{ data: sorted.map((d) => d.total), backgroundColor: '#00ADB5', hoverBackgroundColor: '#3144c5', borderRadius: 4, borderSkipped: false, barThickness: 24, maxBarThickness: 32 }],
                                }}
                                options={{
                                    responsive: true, maintainAspectRatio: false,
                                    plugins: {
                                        legend: { display: false },
                                        tooltip: { backgroundColor: '#222831', titleColor: '#fff', bodyColor: '#8a99af', borderWidth: 0, cornerRadius: 5, padding: 12, callbacks: { label: (c) => ` ${getCurrencySymbol()}${c.parsed.y.toFixed(2)}` } },
                                    },
                                    scales: {
                                        x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { family: 'Inter', size: 12 } } },
                                        y: { grid: { color: '#e2e8f0', borderDash: [4, 4] }, ticks: { color: '#94a3b8', font: { family: 'Inter', size: 12 }, callback: (v) => `${getCurrencySymbol()}${v}` }, border: { display: false } },
                                    },
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
