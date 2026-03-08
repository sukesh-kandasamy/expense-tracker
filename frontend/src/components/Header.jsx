import { useAuth } from '../context/AuthContext';
import { Menu, LogOut, Search, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Header({ sidebarOpen, setSidebarOpen }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="sticky top-0 z-40 flex w-full bg-white border-b border-gray-200 shadow-sm">
            <div className="flex flex-grow items-center justify-between px-4 py-4 md:px-6 2xl:px-11">
                <div className="flex items-center gap-2 sm:gap-4 lg:hidden">
                    <button
                        aria-controls="sidebar"
                        onClick={(e) => {
                            e.stopPropagation();
                            setSidebarOpen(!sidebarOpen);
                        }}
                        className="z-50 block rounded-sm border border-gray-200 bg-white p-1.5 shadow-sm"
                    >
                        <Menu size={20} className="text-gray-800" strokeWidth={2} />
                    </button>
                    {/* Logo for mobile */}
                    <div className="flex items-center gap-2 lg:hidden">
                        <span className="text-lg font-bold text-gray-800 tracking-tight">Trackr</span>
                    </div>
                </div>

                <div className="hidden sm:block">
                    <div className="relative">
                        <button className="absolute left-0 top-1/2 -translate-y-1/2">
                            <Search size={20} className="text-slate-400 hover:text-[#007550] transition-colors" />
                        </button>
                        <input
                            type="text"
                            placeholder="Type to search..."
                            className="w-full bg-transparent pl-9 pr-4 text-sm font-medium focus:outline-none xl:w-80"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-3 2xsm:gap-7">
                    <ul className="flex items-center gap-2 2xsm:gap-4">
                        <li>
                            <button className="relative flex h-8.5 w-8.5 items-center justify-center rounded-full border border-gray-200 bg-white text-slate-400 hover:text-[#007550] transition-colors">
                                <span className="absolute -top-0.5 -right-0.5 z-1 h-2 w-2 rounded-full bg-red"></span>
                                <Bell size={20} />
                            </button>
                        </li>
                    </ul>

                    {/* User Area */}
                    <div className="flex items-center gap-4">
                        <span className="hidden text-right lg:block">
                            <span className="block text-sm font-medium text-gray-800">{user?.name || 'User'}</span>
                            <span className="block text-xs text-slate-400">{user?.email || ''}</span>
                        </span>

                        <div className="h-10 w-10 rounded-full bg-[#007550] flex items-center justify-center text-white font-semibold">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>

                        <button onClick={handleLogout} className="text-slate-400 hover:text-red-500-500 transition-colors" title="Logout">
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}
