import { useState, useEffect } from 'react';
import client from '../api/client';
import { Bot, User, Clock, AlertCircle } from 'lucide-react';

export default function LLMLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const response = await client.get('/chatbot/global_history?limit=100');
            setLogs(response.data.messages || []);
        } catch (err) {
            console.error("Failed to fetch logs:", err);
            setError("Failed to load history logs. The server might be unreachable.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-brand"></div>
                    <span className="text-sm font-medium text-slate-500">Loading global LLM logs...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-3 text-red-500">
                    <AlertCircle size={32} />
                    <span className="text-sm font-medium">{error}</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-8">
            <div className="mx-auto max-w-5xl">
                <header className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-dark flex items-center gap-3">
                            <Bot className="text-brand" size={28} />
                            Trackr LLM Monitor
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">Public monitor exhibiting raw global conversational memory.</p>
                    </div>
                    <button
                        onClick={fetchLogs}
                        className="rounded-md bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm border border-gray-200 hover:bg-slate-50 hover:text-dark transition-colors"
                    >
                        Refresh Logs
                    </button>
                </header>

                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    {logs.length === 0 ? (
                        <div className="p-12 text-center text-slate-500 text-sm">No queries recorded yet.</div>
                    ) : (
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-4">Timestamp</th>
                                    <th className="px-6 py-4 text-center">Type</th>
                                    <th className="px-6 py-4">User</th>
                                    <th className="w-full px-6 py-4">Raw Conversation Turn (JSON Array)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {logs.map((log) => {
                                    const rawDate = new Date(log.timestamp);

                                    // Parse time nicely
                                    const timeStr = rawDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                                    const dateStr = rawDate.toLocaleDateString();

                                    return (
                                        <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 align-top text-slate-500 font-medium">
                                                <div className="flex flex-col gap-0.5">
                                                    <span>{timeStr}</span>
                                                    <span className="text-xs text-slate-400">{dateStr}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 align-top">
                                                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold border bg-purple-50 text-purple-600 border-purple-100/50">
                                                    <Bot size={14} />
                                                    Interaction turn
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 align-top">
                                                <div className="text-xs text-slate-500 truncate max-w-[150px] font-mono">
                                                    {log.email}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 w-full text-slate-600">
                                                <div className="whitespace-pre flex font-mono text-[12px] leading-relaxed break-words bg-slate-800 text-green-400 p-4 rounded-md border border-slate-700 max-h-96 overflow-y-auto w-[600px] xl:w-[800px]">
                                                    {JSON.stringify(log.history, null, 2)}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
