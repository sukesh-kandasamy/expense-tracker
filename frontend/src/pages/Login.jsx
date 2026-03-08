import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) { toast.error('Please fill in all fields'); return; }
        setLoading(true);
        try { await login(email, password); toast.success('Welcome back!'); navigate('/'); }
        catch (err) { toast.error(err.response?.data?.detail || 'Login failed'); }
        finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
            <div className="w-full max-w-[360px] animate-[fadeIn_0.3s_ease_forwards]">
                <div className="text-center mb-8">
                    <div className="w-10 h-10 bg-[#007550] rounded-lg flex items-center justify-center text-white text-lg font-bold mx-auto mb-4">$</div>
                    <h1 className="text-xl font-bold text-gray-800">Sign in</h1>
                    <p className="text-sm text-slate-400 mt-1">to continue to ExpenseTracker</p>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)]">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-[13px] font-medium text-slate-500 mb-1">Email</label>
                            <input id="email" type="email" className="w-full px-4 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" placeholder="you@example.com"
                                value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-[13px] font-medium text-slate-500 mb-1">Password</label>
                            <div className="relative">
                                <input id="password" type={showPassword ? "text" : "password"} className="w-full pl-4 pr-10 py-3 bg-transparent border-[1.5px] border-gray-200 rounded-md text-sm text-gray-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400" placeholder="Enter password"
                                    value={password} onChange={(e) => setPassword(e.target.value)} />
                                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors" onClick={() => setShowPassword(!showPassword)}>
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                        <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-5 py-2.5 transition-all active:scale-95 bg-blue-600 text-white hover:bg-blue-700 shadow-sm w-full !mt-5" disabled={loading}>
                            {loading ? <span className="inline-block w-4 h-4 rounded-full border-2 border-gray-200 border-t-blue-600 animate-spin" /> : 'Continue'}
                        </button>
                    </form>
                </div>

                <p className="text-center mt-6 text-[13px] text-slate-400">
                    No account? <Link to="/signup" className="text-[#007550] font-medium no-underline hover:underline">Create one</Link>
                </p>
            </div>
        </div>
    );
}
