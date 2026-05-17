import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../../lib/auth';
import { Server } from 'lucide-react';
export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const result = await login(username, password);
            if (result)
                navigate('/', { replace: true });
            else
                setError('Sai tài khoản hoặc mật khẩu');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "min-h-screen flex items-center justify-center bg-gray-950", children: _jsxs("div", { className: "w-full max-w-sm", children: [_jsxs("div", { className: "text-center mb-8", children: [_jsx(Server, { size: 48, className: "mx-auto text-emerald-400 mb-3" }), _jsx("h1", { className: "text-2xl font-bold text-white", children: "ArkAse" }), _jsx("p", { className: "text-gray-500 text-sm", children: "ARK Server Manager" })] }), _jsxs("form", { onSubmit: handleSubmit, className: "bg-gray-900 rounded-xl p-6 border border-gray-800", children: [error && _jsx("div", { className: "bg-red-900/30 text-red-400 text-sm p-3 rounded-lg mb-4 border border-red-800", children: error }), _jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-sm text-gray-400 mb-1", children: "T\u00E0i kho\u1EA3n" }), _jsx("input", { type: "text", value: username, onChange: e => setUsername(e.target.value), className: "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500", autoFocus: true })] }), _jsxs("div", { className: "mb-6", children: [_jsx("label", { className: "block text-sm text-gray-400 mb-1", children: "M\u1EADt kh\u1EA9u" }), _jsx("input", { type: "password", value: password, onChange: e => setPassword(e.target.value), className: "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500" })] }), _jsx("button", { type: "submit", disabled: loading, className: "w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50", children: loading ? 'Đang đăng nhập...' : 'Đăng nhập' })] })] }) }));
}
