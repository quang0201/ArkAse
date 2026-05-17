import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { apiPost } from '../../lib/api';
import { onJobProgress, offJobProgress } from '../../lib/ws';
import { Download, CheckCircle, AlertCircle } from 'lucide-react';
const steps = ['Cài đặt SteamCMD', 'Tải ARK Server', 'Kiểm tra'];
export default function ServerSetupWizard({ onInstalled }) {
    const [step, setStep] = useState(0);
    const [progress, setProgress] = useState(0);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [installing, setInstalling] = useState(false);
    useEffect(() => {
        const handler = (data) => {
            setProgress(data.progress);
            setMessage(data.message);
            if (data.progress >= 30)
                setStep(1);
            if (data.progress >= 90)
                setStep(2);
            if (data.progress >= 100) {
                setTimeout(() => onInstalled(), 1000);
            }
        };
        onJobProgress(handler);
        return () => { offJobProgress(handler); };
    }, [onInstalled]);
    const handleInstall = async () => {
        setInstalling(true);
        setError('');
        try {
            await apiPost('/server/install', { mapName: 'TheIsland_WP' });
        }
        catch {
            setError('Lỗi cài đặt. Thử lại.');
            setInstalling(false);
        }
    };
    return (_jsxs("div", { className: "max-w-2xl", children: [_jsx("h2", { className: "text-2xl font-bold mb-6", children: "C\u00E0i \u0111\u1EB7t ARK Server" }), _jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-6", children: [_jsx("div", { className: "flex items-center justify-between mb-6", children: steps.map((label, i) => (_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: `w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${i < step ? 'bg-emerald-600 text-white' :
                                        i === step && installing ? 'bg-emerald-600 text-white animate-pulse' :
                                            'bg-gray-800 text-gray-500'}`, children: i < step ? _jsx(CheckCircle, { size: 16 }) : i + 1 }), _jsx("span", { className: `text-sm ${i <= step ? 'text-gray-200' : 'text-gray-600'}`, children: label })] }, i))) }), installing && (_jsxs("div", { className: "mb-4", children: [_jsx("div", { className: "h-2 bg-gray-800 rounded-full overflow-hidden", children: _jsx("div", { className: "h-full bg-emerald-600 transition-all duration-300", style: { width: `${progress}%` } }) }), _jsx("p", { className: "text-sm text-gray-400 mt-2", children: message })] })), error && (_jsxs("div", { className: "bg-red-900/30 text-red-400 text-sm p-3 rounded-lg mb-4 border border-red-800 flex items-center gap-2", children: [_jsx(AlertCircle, { size: 16 }), error] })), !installing && (_jsxs("button", { onClick: handleInstall, className: "w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 rounded-lg transition-colors", children: [_jsx(Download, { size: 18 }), "B\u1EAFt \u0111\u1EA7u c\u00E0i \u0111\u1EB7t"] }))] })] }));
}
