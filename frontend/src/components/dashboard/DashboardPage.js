import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { apiGet } from '../../lib/api';
import { onServerStatus } from '../../lib/ws';
import { Server, Activity, Cpu } from 'lucide-react';
export default function DashboardPage() {
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        apiGet('/server').then(data => {
            if (data)
                setStatus(data);
            setLoading(false);
        });
        const handler = (data) => {
            setStatus(prev => prev ? { ...prev, status: data.status } : null);
        };
        onServerStatus(handler);
    }, []);
    if (loading)
        return _jsx("div", { className: "text-gray-400", children: "\u0110ang t\u1EA3i..." });
    const statusColor = {
        NotInstalled: 'text-gray-400',
        Stopped: 'text-red-400',
        Starting: 'text-yellow-400',
        Running: 'text-emerald-400',
        Stopping: 'text-orange-400'
    };
    const statusLabel = {
        NotInstalled: 'Chưa cài đặt',
        Stopped: 'Đã dừng',
        Starting: 'Đang khởi động',
        Running: 'Đang chạy',
        Stopping: 'Đang dừng'
    };
    return (_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold mb-6", children: "Dashboard" }), !status ? (_jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-8 text-center", children: [_jsx(Server, { size: 48, className: "mx-auto text-gray-600 mb-4" }), _jsx("p", { className: "text-gray-400 text-lg mb-2", children: "Ch\u01B0a c\u00F3 server n\u00E0o \u0111\u01B0\u1EE3c c\u00E0i \u0111\u1EB7t" }), _jsx("p", { className: "text-gray-500 text-sm", children: "V\u00E0o m\u1EE5c Server \u0111\u1EC3 b\u1EAFt \u0111\u1EA7u c\u00E0i \u0111\u1EB7t" })] })) : (_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-5", children: [_jsxs("div", { className: "flex items-center gap-3 mb-3", children: [_jsx(Server, { size: 20, className: "text-emerald-400" }), _jsx("span", { className: "text-gray-400 text-sm", children: "Tr\u1EA1ng th\u00E1i" })] }), _jsx("p", { className: `text-2xl font-bold ${statusColor[status.status]}`, children: statusLabel[status.status] })] }), _jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-5", children: [_jsxs("div", { className: "flex items-center gap-3 mb-3", children: [_jsx(Activity, { size: 20, className: "text-emerald-400" }), _jsx("span", { className: "text-gray-400 text-sm", children: "T\u00EAn server" })] }), _jsx("p", { className: "text-2xl font-bold text-white", children: status.name })] }), _jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-5", children: [_jsxs("div", { className: "flex items-center gap-3 mb-3", children: [_jsx(Cpu, { size: 20, className: "text-emerald-400" }), _jsx("span", { className: "text-gray-400 text-sm", children: "Phi\u00EAn b\u1EA3n" })] }), _jsx("p", { className: "text-2xl font-bold text-white", children: status.version ?? '-' })] })] }))] }));
}
