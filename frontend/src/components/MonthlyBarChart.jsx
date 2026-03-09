import { useState, useEffect, useRef } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { BarChart } from 'lucide-react';
import EmptyState from './EmptyState';
import client from '../api/client';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function MonthlyBarChart({ data: initialData }) {
    const [data, setData] = useState([]);
    const [skip, setSkip] = useState(6);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);

    const scrollRef = useRef(null);
    const prevScrollWidth = useRef(0);

    useEffect(() => {
        if (initialData) {
            setData(initialData);
            setSkip(initialData.length);
            setHasMore(initialData.length >= 6);

            // Scroll to the rightmost edge initially to see current dates
            setTimeout(() => {
                if (scrollRef.current) {
                    scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
                }
            }, 100);
        }
    }, [initialData]);

    const handleScroll = async (e) => {
        if (e.target.scrollLeft <= 5 && hasMore && !loading) {
            setLoading(true);
            try {
                const res = await client.get(`/dashboard/monthly-trend?skip=${skip}&limit=6`);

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

    if (!data || data.length === 0) return <EmptyState icon={<BarChart size={40} strokeWidth={1.5} className="text-slate-700 mb-4 drop-shadow-sm opacity-50" />} title="No data" description="Add expenses to see trends" />;

    const sorted = [...data].reverse();
    // Calculate exact width needed based on number of bars (e.g. 60px per bar), MINIMUM 100% of container
    const widthPixels = sorted.length * 50;

    return (
        <div ref={scrollRef} onScroll={handleScroll} className="w-full overflow-x-auto custom-scrollbar pb-2">
            <div className="flex justify-end min-w-full w-max">
                <div className="relative h-[240px]" style={{ width: Math.max(widthPixels, scrollRef.current?.clientWidth || 0) + 'px', minWidth: '100%' }}>
                    <Bar
                        data={{
                            labels: sorted.map((d) => d.month),
                            datasets: [{ data: sorted.map((d) => d.total), backgroundColor: '#00ADB5', hoverBackgroundColor: '#3144c5', borderRadius: 4, borderSkipped: false, barThickness: 24, maxBarThickness: 32 }],
                        }}
                        options={{
                            responsive: true, maintainAspectRatio: false,
                            plugins: {
                                legend: { display: false },
                                tooltip: { backgroundColor: '#222831', titleColor: '#fff', bodyColor: '#8a99af', borderWidth: 0, cornerRadius: 5, padding: 12, callbacks: { label: (c) => ` ₹${c.parsed.y.toFixed(2)}` } },
                            },
                            scales: {
                                x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { family: 'Inter', size: 12 } } },
                                y: { grid: { color: '#e2e8f0', borderDash: [4, 4] }, ticks: { color: '#94a3b8', font: { family: 'Inter', size: 12 }, callback: (v) => `₹${v}` }, border: { display: false } },
                            },
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
