export default function EmptyState({ icon = '📋', title, description }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center animate-[fadeIn_0.3s_ease_forwards]">
            <span className="text-5xl mb-4 block">{icon}</span>
            <h3 className="text-base font-semibold text-gray-800 mb-1">{title}</h3>
            <p className="text-sm text-slate-400 max-w-[280px]">{description}</p>
        </div>
    );
}
