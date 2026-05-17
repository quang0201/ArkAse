import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Server, Settings, LogOut } from 'lucide-react';
import { logout, getSession } from '../../lib/auth';
import { hasPermission } from '../../lib/permissions';
const links = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard', permission: 'server.view' },
    { to: '/server', icon: Server, label: 'Server', permission: 'server.view' },
    { to: '/config', icon: Settings, label: 'Config', permission: 'config.read' }
];
export default function Sidebar() {
    const session = getSession();
    return (_jsxs("aside", { className: "w-64 bg-gray-900 border-r border-gray-800 flex flex-col h-screen", children: [_jsxs("div", { className: "p-4 border-b border-gray-800", children: [_jsx("h1", { className: "text-xl font-bold text-emerald-400", children: "ArkAse" }), _jsx("p", { className: "text-xs text-gray-500 mt-1", children: session?.displayName })] }), _jsx("nav", { className: "flex-1 p-2", children: links.filter(l => hasPermission(l.permission)).map(link => (_jsxs(NavLink, { to: link.to, className: ({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`, children: [_jsx(link.icon, { size: 18 }), link.label] }, link.to))) }), _jsx("div", { className: "p-2 border-t border-gray-800", children: _jsxs("button", { onClick: logout, className: "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:bg-gray-800 hover:text-red-400 w-full transition-colors", children: [_jsx(LogOut, { size: 18 }), "\u0110\u0103ng xu\u1EA5t"] }) })] }));
}
