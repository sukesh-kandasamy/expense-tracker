import { AlertTriangle, X } from 'lucide-react';

export default function DeleteConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title = "Delete item?",
    description = "Are you sure you want to delete this? This action cannot be undone.",
    isLoading = false
}) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-0">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm animate-[fadeIn_0.2s_ease_forwards]"
                onClick={onClose}
            />

            {/* Modal Panel */}
            <div className="relative w-full max-w-md transform overflow-hidden rounded-xl bg-white shadow-2xl text-left align-middle transition-all animate-[fadeIn_0.3s_ease_forwards] border border-gray-200">
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition-colors"
                >
                    <X size={20} />
                </button>

                <div className="p-6">
                    <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full bg-red-50 text-red-500">
                            <AlertTriangle size={20} strokeWidth={2} />
                        </div>
                        <div className="flex-1 mt-1">
                            <h3 className="text-lg font-semibold text-gray-800 tracking-tight">
                                {title}
                            </h3>
                            <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                                {description}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-slate-100">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                        className="inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-4 py-2 transition-all active:scale-95 bg-white border border-gray-200 text-slate-700 hover:bg-slate-50 shadow-sm"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isLoading}
                        className="inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-4 py-2 transition-all active:scale-95 bg-red-600 text-white hover:bg-red-700 shadow-sm"
                    >
                        {isLoading ? (
                            <span className="inline-block w-4 h-4 rounded-full border-2 border-gray-200/30 border-t-white animate-spin" />
                        ) : (
                            'Delete'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
