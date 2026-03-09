import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Menu, LogOut, Search, Bell, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Header({ sidebarOpen, setSidebarOpen }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [showDropdown, setShowDropdown] = useState(false);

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
                            <Search size={20} className="text-slate-400 hover:text-brand transition-colors" />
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
                            <button className="relative flex h-8.5 w-8.5 items-center justify-center rounded-full border border-gray-200 bg-white text-slate-400 hover:text-brand transition-colors">
                                <span className="absolute -top-0.5 -right-0.5 z-1 h-2 w-2 rounded-full bg-red"></span>
                                <Bell size={20} />
                            </button>
                        </li>
                    </ul>

                    {/* User Area */}
                    <div className="flex items-center gap-4 relative">
                        <span className="hidden text-right lg:block">
                            <span className="block text-sm font-medium text-gray-800">{user?.name || 'User'}</span>
                            <span className="block text-xs text-slate-400">{user?.email || ''}</span>
                        </span>

                        <button onClick={() => setShowDropdown(!showDropdown)} className="relative flex rounded-full focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" title="Profile Options">
                            <span className="absolute -inset-1.5"></span>
                            <span className="sr-only">Open user menu</span>
                            <div className="size-10 rounded-full bg-brand flex items-center justify-center text-white font-semibold outline -outline-offset-1 outline-white/10 shadow-sm">
                                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                        </button>

                        {showDropdown && (
                            <div className="absolute right-0 top-full mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black/5 focus:outline-none animate-[fadeIn_0.1s_ease_out] z-[60]">
                                <button onClick={() => { setShowDropdown(false); navigate('/settings'); }} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none transition-colors">
                                    Settings
                                </button>
                                <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none transition-colors">
                                    Sign out
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
