export function CardSkeleton({ lines = 3 }) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)] animate-[fadeIn_0.3s_ease_forwards]">
            <div className="rounded-lg bg-[linear-gradient(90deg,#f3f4f6_25%,#e5e7eb_37%,#f3f4f6_63%)] bg-[length:400%_100%] animate-[shimmer_1.4s_ease_infinite] h-3 w-24 mb-4" />
            {Array.from({ length: lines }).map((_, i) => (
                <div key={i} className={`rounded-lg bg-[linear-gradient(90deg,#f3f4f6_25%,#e5e7eb_37%,#f3f4f6_63%)] bg-[length:400%_100%] animate-[shimmer_1.4s_ease_infinite] h-3 mb-2.5 ${i === lines - 1 ? 'w-3/5' : 'w-full'}`} />
            ))}
        </div>
    );
}

export function TableSkeleton({ rows = 5, cols = 4 }) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)] !p-0 animate-[fadeIn_0.3s_ease_forwards]">
            <div className="px-5 py-3 border-b border-gray-200">
                <div className="flex gap-8">
                    {Array.from({ length: cols }).map((_, i) => (
                        <div key={i} className="rounded-lg bg-[linear-gradient(90deg,#f3f4f6_25%,#e5e7eb_37%,#f3f4f6_63%)] bg-[length:400%_100%] animate-[shimmer_1.4s_ease_infinite] h-2.5 w-16" />
                    ))}
                </div>
            </div>
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="flex gap-8 px-5 py-3.5 border-b border-slate-100 last:border-0">
                    {Array.from({ length: cols }).map((_, j) => (
                        <div key={j} className={`rounded-lg bg-[linear-gradient(90deg,#f3f4f6_25%,#e5e7eb_37%,#f3f4f6_63%)] bg-[length:400%_100%] animate-[shimmer_1.4s_ease_infinite] h-3 ${j === 0 ? 'w-20' : j === cols - 1 ? 'w-14' : 'w-28'}`} />
                    ))}
                </div>
            ))}
        </div>
    );
}

export function DashboardSkeleton() {
    return (
        <div className="animate-[fadeIn_0.3s_ease_forwards]">
            <div className="rounded-lg bg-[linear-gradient(90deg,#f3f4f6_25%,#e5e7eb_37%,#f3f4f6_63%)] bg-[length:400%_100%] animate-[shimmer_1.4s_ease_infinite] h-7 w-32 mb-6" />
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)]">
                        <div className="rounded-lg bg-[linear-gradient(90deg,#f3f4f6_25%,#e5e7eb_37%,#f3f4f6_63%)] bg-[length:400%_100%] animate-[shimmer_1.4s_ease_infinite] h-3 w-20 mb-3" />
                        <div className="rounded-lg bg-[linear-gradient(90deg,#f3f4f6_25%,#e5e7eb_37%,#f3f4f6_63%)] bg-[length:400%_100%] animate-[shimmer_1.4s_ease_infinite] h-6 w-28" />
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)]">
                    <div className="rounded-lg bg-[linear-gradient(90deg,#f3f4f6_25%,#e5e7eb_37%,#f3f4f6_63%)] bg-[length:400%_100%] animate-[shimmer_1.4s_ease_infinite] h-3 w-28 mb-4" />
                    <div className="rounded-lg bg-[linear-gradient(90deg,#f3f4f6_25%,#e5e7eb_37%,#f3f4f6_63%)] bg-[length:400%_100%] animate-[shimmer_1.4s_ease_infinite] h-[220px] w-full" />
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)]">
                    <div className="rounded-lg bg-[linear-gradient(90deg,#f3f4f6_25%,#e5e7eb_37%,#f3f4f6_63%)] bg-[length:400%_100%] animate-[shimmer_1.4s_ease_infinite] h-3 w-24 mb-4" />
                    <div className="rounded-lg bg-[linear-gradient(90deg,#f3f4f6_25%,#e5e7eb_37%,#f3f4f6_63%)] bg-[length:400%_100%] animate-[shimmer_1.4s_ease_infinite] h-[220px] w-full" />
                </div>
            </div>
        </div>
    );
}
