import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, User, Bot, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import client from '../api/client';
import { getCurrencySymbol } from '../utils/formatters';

export default function ChatBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [hasFetchedInitial, setHasFetchedInitial] = useState(false);
    const [skip, setSkip] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [tableData, setTableData] = useState(null);

    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const scrollContainerRef = useRef(null);
    const inputRef = useRef(null);
    const prevScrollHeight = useRef(0);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Fetch history or welcome message on first open
    useEffect(() => {
        if (isOpen && !hasFetchedInitial) {
            const fetchInitial = async () => {
                setHasFetchedInitial(true);
                setIsTyping(true);
                try {
                    const response = await client.get('/chatbot/history?skip=0&limit=5');
                    const history = response.data.messages;

                    if (history.length > 0) {
                        setMessages(history.map(m => ({ id: m.id || Date.now() + Math.random(), text: m.text, isBot: m.sender === 'bot' })));
                        setSkip(5);
                        if (history.length < 5) setHasMore(false);
                        setTimeout(scrollToBottom, 100);
                    } else {
                        // Empty history, fetch welcome
                        const welcomeRes = await client.get('/chatbot/welcome');
                        setMessages([{ id: Date.now(), text: welcomeRes.data.reply, isBot: true }]);
                    }
                } catch (error) {
                    console.error('Failed to load chat history:', error);
                    setMessages([{ id: Date.now(), text: "Hello there, I am Trackr, your chatbot help to track your expense related things, you can feel free to ask about anything about expenses.", isBot: true }]);
                } finally {
                    setIsTyping(false);
                }
            };
            fetchInitial();
        }
    }, [isOpen, hasFetchedInitial]);

    const handleScroll = async (e) => {
        const { scrollTop } = e.target;
        if (scrollTop === 0 && hasMore && !isLoadingMore && messages.length > 0) {
            setIsLoadingMore(true);
            try {
                const response = await client.get(`/chatbot/history?skip=${skip}&limit=5`);
                const olderMessages = response.data.messages;

                if (olderMessages.length > 0) {
                    prevScrollHeight.current = scrollContainerRef.current.scrollHeight;
                    const formatted = olderMessages.map(m => ({ id: m.id || Date.now() + Math.random(), text: m.text, isBot: m.sender === 'bot' }));

                    setMessages(prev => [...formatted, ...prev]);
                    setSkip(prev => prev + olderMessages.length);
                }
                if (olderMessages.length < 5) setHasMore(false);
            } catch (error) {
                console.error("Failed to fetch older messages:", error);
            } finally {
                setIsLoadingMore(false);
            }
        }
    };

    // Scroll behavior effect
    useEffect(() => {
        if (prevScrollHeight.current > 0 && scrollContainerRef.current) {
            // If we just prepended messages, maintain scroll to avoid jumping

            // Allow DOM to flush
            setTimeout(() => {
                if (scrollContainerRef.current) {
                    const newScrollHeight = scrollContainerRef.current.scrollHeight;
                    scrollContainerRef.current.scrollTop = newScrollHeight - prevScrollHeight.current;
                    prevScrollHeight.current = 0;
                }
            }, 10);
        } else {
            // Otherwise, we added a new message or isTyping changed, normal scroll down
            scrollToBottom();
        }
    }, [messages, isTyping]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isTyping) return;

        const currentInput = input;

        // Add user message immediately
        const userMessage = { id: Date.now(), text: currentInput, isBot: false };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsTyping(true);
        setSkip(prev => prev + 1); // Account for new user message

        try {
            // Send request to backend API
            const response = await client.post('/chatbot/', {
                message: currentInput
            });

            // Wait slightly for smoother UX even on fast responses
            await new Promise(r => setTimeout(r, 600));

            setMessages(prev => [...prev, {
                id: Date.now(),
                text: response.data.reply,
                isBot: true
            }]);
            setSkip(prev => prev + 1); // Account for new bot message
        } catch (error) {
            console.error('Chatbot API error:', error);
            setMessages(prev => [...prev, {
                id: Date.now(),
                text: "I'm sorry, I am having trouble connecting to the server right now.",
                isBot: true
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end">
            {/* Chat Window */}
            {isOpen && (
                <div className="mb-4 w-[340px] sm:w-[400px] h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5">
                    {/* Header */}
                    <div className="bg-brand p-4 text-white flex justify-between items-center shadow-sm z-10">
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-1.5 rounded-lg">
                                <Bot size={22} className="text-white" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-[15px] leading-tight">Trackr Assistant</h3>
                                <p className="text-xs text-blue-100 flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block animate-pulse"></span>
                                    Online
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-xl transition-colors"
                            title="Close chat"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Messages */}
                    <div
                        className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 flex flex-col"
                        ref={scrollContainerRef}
                        onScroll={handleScroll}
                    >
                        {isLoadingMore && (
                            <div className="flex justify-center py-2">
                                <Loader2 className="w-5 h-5 text-brand animate-spin" />
                            </div>
                        )}
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex gap-3 ${msg.isBot ? 'flex-row' : 'flex-row-reverse'}`}
                            >
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.isBot ? 'bg-gradient-to-br from-brand to-[#22C55E] text-white' : 'bg-slate-200 text-slate-600'}`}>
                                    {msg.isBot ? <Bot size={16} /> : <User size={16} />}
                                </div>
                                <div
                                    className={`max-w-[85%] sm:max-w-[75%] px-4 py-2.5 rounded-2xl shadow-sm ${msg.isBot
                                        ? 'bg-white border border-slate-100 text-gray-800 rounded-tl-sm'
                                        : 'bg-brand text-white rounded-tr-sm'
                                        }`}
                                >
                                    <div className="text-[14px] leading-relaxed prose prose-sm max-w-none prose-p:my-1 prose-table:my-2 prose-th:bg-brand prose-th:text-white prose-th:px-2 prose-th:py-1 prose-td:px-2 prose-td:py-1 prose-td:border prose-td:border-slate-200">
                                        <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                                code({ node, inline, className, children, ...props }) {
                                                    const match = /language-(\w+)/.exec(className || '');
                                                    const rawText = String(children).replace(/\n$/, '');

                                                    // Detect if it is the expenses JSON block either by language or by raw JSON array format
                                                    const isExpensesBlock = (match && match[1] === 'expenses') || (rawText.startsWith('[{') && rawText.endsWith('}]'));

                                                    if (!inline && isExpensesBlock) {
                                                        try {
                                                            const data = JSON.parse(rawText);
                                                            return (
                                                                <div className="mt-2.5">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setTableData(data)}
                                                                        className="w-full text-[13px] bg-white text-brand border border-brand px-3 py-2 rounded-lg hover:bg-slate-50 font-medium transition-colors shadow-sm"
                                                                    >
                                                                        View Details in Table
                                                                    </button>
                                                                </div>
                                                            );
                                                        } catch (e) {
                                                            return <code className={className} {...props}>{children}</code>;
                                                        }
                                                    }
                                                    return <code className={className} {...props}>{children}</code>;
                                                },
                                                table: ({ node, ...props }) => (
                                                    <div className="overflow-x-auto my-2 rounded-md border border-slate-200 hide-scrollbar">
                                                        <table className="w-full text-left min-w-max border-collapse" {...props} />
                                                    </div>
                                                )
                                            }}
                                        >
                                            {msg.text}
                                        </ReactMarkdown>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Typing Indicator */}
                        {isTyping && (
                            <div className="flex gap-3 flex-row items-center animate-in fade-in duration-300">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm bg-gradient-to-br from-brand to-[#22C55E] text-white">
                                    <Bot size={16} />
                                </div>
                                <div className="bg-white border border-slate-100 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm flex gap-1">
                                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-100 flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about your finances..."
                            className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200/50 focus:bg-white border border-transparent focus:border-brand/30 rounded-full text-[14px] transition-colors focus:outline-none focus:ring-4 focus:ring-brand/10"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || isTyping}
                            className="w-11 h-11 flex items-center justify-center bg-brand text-white rounded-full hover:bg-dark transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                            title="Send message"
                        >
                            <Send size={18} className="translate-x-[-1px] translate-y-[1px]" />
                        </button>
                    </form>
                </div>
            )}

            {/* Floating Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="group relative w-14 h-14 bg-gradient-to-br from-brand to-[#22C55E] rounded-full shadow-lg hover:shadow-xl flex items-center justify-center text-white hover:scale-105 transition-all duration-300"
                    aria-label="Open Trackr Assistant"
                >
                    <MessageCircle size={28} className="group-hover:hidden transition-all" />
                    <Bot size={28} className="hidden group-hover:block transition-all" />
                    {/* Notification Dot */}
                    <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 border-2 border-white rounded-full"></span>
                </button>
            )}
            {/* Expense Table Modal */}
            {tableData && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-[90%] max-w-2xl max-h-[80vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="bg-brand p-4 text-white flex justify-between items-center">
                            <h3 className="font-semibold text-[16px]">Expense Breakdown</h3>
                            <button
                                onClick={() => setTableData(null)}
                                className="text-white/80 hover:text-white hover:bg-white/20 p-1.5 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-4 overflow-y-auto">
                            <div className="border border-slate-200 rounded-xl overflow-hidden">
                                <table className="w-full text-left border-collapse min-w-[500px]">
                                    <thead className="bg-slate-50">
                                        <tr>
                                            <th className="p-3 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                                            <th className="p-3 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">Category</th>
                                            <th className="p-3 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">Amount</th>
                                            <th className="p-3 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">Description</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {tableData.map((item, i) => (
                                            <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="p-3 text-sm text-slate-700 whitespace-nowrap">{item.date}</td>
                                                <td className="p-3 text-sm">
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                                                        {item.category}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-sm font-semibold text-brand whitespace-nowrap">{getCurrencySymbol()}{item.amount}</td>
                                                <td className="p-3 text-sm text-slate-600 truncate max-w-[200px]" title={item.description}>{item.description}</td>
                                            </tr>
                                        ))}
                                        {tableData.length === 0 && (
                                            <tr>
                                                <td colSpan="4" className="p-4 text-center text-slate-500 text-sm">No expenses match this query.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
