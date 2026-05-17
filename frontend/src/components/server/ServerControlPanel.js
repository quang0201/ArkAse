import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from 'react';
import { apiPost, apiGet } from '../../lib/api';
import { onServerLog, onServerStatus, offServerLog, offServerStatus } from '../../lib/ws';
import { Play, Square, RotateCw } from 'lucide-react';
export default function ServerControlPanel({ status, onStatusChange }) {
    const [logs, setLogs] = useState([]);
    const [actionLoading, setActionLoading] = useState(false);
    const logRef = useRef(null);
    useEffect(() => {
        apiGet('/server/log').then(data => { if (data)
            setLogs(data); });
        const logHandler = (data) => setLogs(prev => [...prev.slice(-300), data.line]);
        const statusHandler = () => onStatusChange();
        onServerLog(logHandler);
        onServerStatus(statusHandler);
        return () => { offServerLog(logHandler); offServerStatus(statusHandler); };
    }, [onStatusChange]);
    useEffect(() => {
        logRef.current?.scrollTo(0, logRef.current.scrollHeight);
    }, [logs]);
    const handleAction = async (action) => {
        setActionLoading(true);
        await apiPost(`/server/${action}`);
        setActionLoading(false);
    };
    const isRunning = status.status === 'Running';
    const isStopped = status.status === 'Stopped';
    const isTransitioning = status.status === 'Starting' || status.status === 'Stopping';
    return (_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold mb-6", children: "\u0110i\u1EC1u khi\u1EC3n Server" }), _jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-6 mb-4", children: [_jsxs("div", { className: "flex items-center gap-4 mb-4", children: [_jsx("div", { className: `w-3 h-3 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse' : isTransitioning ? 'bg-yellow-400 animate-pulse' : 'bg-red-400'}` }), _jsx("span", { className: "text-lg font-medium", children: status.name }), _jsx("span", { className: "text-sm text-gray-500 ml-auto", children: status.status })] }), _jsxs("div", { className: "flex gap-3", children: [_jsxs("button", { onClick: () => handleAction('start'), disabled: !isStopped || actionLoading, className: "flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors", children: [_jsx(Play, { size: 16 }), " Start"] }), _jsxs("button", { onClick: () => handleAction('stop'), disabled: !isRunning || actionLoading, className: "flex items-center gap-2 bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors", children: [_jsx(Square, { size: 16 }), " Stop"] }), _jsxs("button", { onClick: () => handleAction('restart'), disabled: !isRunning || actionLoading, className: "flex items-center gap-2 bg-yellow-600 hover:bg-yellow-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors", children: [_jsx(RotateCw, { size: 16 }), " Restart"] })] })] }), _jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl overflow-hidden", children: [_jsx("div", { className: "px-4 py-2 bg-gray-800 text-sm text-gray-400 font-medium", children: "Console" }), _jsx("div", { ref: logRef, className: "p-4 h-80 overflow-y-auto font-mono text-sm text-gray-300", children: logs.length === 0 ? (_jsx("p", { className: "text-gray-600", children: "Ch\u01B0a c\u00F3 log. Nh\u1EA5n Start \u0111\u1EC3 kh\u1EDFi \u0111\u1ED9ng server." })) : (logs.map((l, i) => _jsx("div", { children: l }, i))) })] })] }));
}
