import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard, CirclePlus, ReceiptText, Shapes,
    WalletCards, LogOut, Menu, X, Settings, ArchiveRestore
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
    { path: '/', icon: <LayoutDashboard strokeWidth={2} />, label: 'Dashboard' },
    { path: '/add', icon: <CirclePlus strokeWidth={2} />, label: 'Add Expense' },
    { path: '/transactions', icon: <ReceiptText strokeWidth={2} />, label: 'Transactions' },
    { path: '/categories', icon: <Shapes strokeWidth={2} />, label: 'Categories' },
    { path: '/budgets', icon: <WalletCards strokeWidth={2} />, label: 'Budgets' },
    { path: '/recycle-bin', icon: <ArchiveRestore strokeWidth={2} />, label: 'Recycle Bin' },
];

export default function Navbar({ sidebarOpen, setSidebarOpen }) {
    return (
        <aside
            className={`absolute left-0 top-0 z-[100] flex h-screen w-[260px] flex-col overflow-y-hidden bg-dark duration-300 ease-linear lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
        >
            {/* SIDEBAR HEADER */}
            <div className="flex items-center justify-between gap-2 px-6 py-5.5 lg:py-6.5 mt-4">
                <div className="flex items-center gap-3">
                    <WalletCards className="text-brand text-2xl" strokeWidth={2.5} />
                    <span className="text-xl font-bold text-white tracking-tight">Trackr</span>
                </div>

                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="block lg:hidden text-slate-500 hover:text-white"
                >
                    <X size={24} />
                </button>
            </div>

            <div className="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear">
                <nav className="mt-5 px-4 lg:mt-9 font-medium">
                    <div>
                        <h3 className="mb-4 ml-4 text-sm font-semibold text-slate-600 uppercase tracking-widest">
                            Menu
                        </h3>

                        <ul className="mb-6 flex flex-col gap-1.5">
                            {navItems.map((item) => (
                                <li key={item.path}>
                                    <NavLink
                                        to={item.path}
                                        end={item.path === '/'}
                                        onClick={() => setSidebarOpen(false)}
                                        className={({ isActive }) =>
                                            `group relative flex items-center gap-3 rounded-sm px-4 py-2.5 text-[15px] font-medium duration-300 ease-in-out ${isActive
                                                ? 'bg-slate-800 text-white'
                                                : 'text-slate-500 hover:bg-slate-800 hover:text-white'
                                            }`
                                        }
                                    >
                                        <span className={`flex justify-center opacity-80 ${window.location.pathname === item.path ? 'text-brand' : ''}`}>{item.icon}</span>
                                        {item.label}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                </nav>
            </div>
        </aside>
    );
}
