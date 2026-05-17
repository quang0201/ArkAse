import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { apiGet, apiPut } from '../../lib/api';
import { Save, FileText } from 'lucide-react';
const FILES = ['GameUserSettings.ini', 'Game.ini'];
export default function ConfigEditorPage() {
    const [fileName, setFileName] = useState(FILES[0]);
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [raw, setRaw] = useState('');
    useEffect(() => {
        setLoading(true);
        apiGet(`/config/${fileName}`).then(data => {
            setConfig(data);
            if (data)
                setRaw(configToText(data));
            setLoading(false);
        });
    }, [fileName]);
    const configToText = (cfg) => Object.entries(cfg).map(([section, keys]) => `[${section}]\n${Object.entries(keys).map(([k, v]) => `${k}=${v}`).join('\n')}`).join('\n\n');
    const textToConfig = (text) => {
        const result = {};
        let currentSection = '';
        for (const line of text.split('\n')) {
            const trimmed = line.trim();
            if (!trimmed)
                continue;
            const secMatch = trimmed.match(/^\[(.+)\]$/);
            if (secMatch) {
                currentSection = secMatch[1];
                result[currentSection] = {};
                continue;
            }
            const kvMatch = trimmed.match(/^(.+?)\s*=\s*(.+)$/);
            if (kvMatch && currentSection)
                result[currentSection][kvMatch[1]] = kvMatch[2];
        }
        return result;
    };
    const handleSave = async () => {
        setSaving(true);
        const parsed = textToConfig(raw);
        await apiPut(`/config/${fileName}`, parsed);
        setConfig(parsed);
        setSaving(false);
    };
    if (loading)
        return _jsx("div", { className: "text-gray-400", children: "\u0110ang t\u1EA3i..." });
    return (_jsxs("div", { children: [_jsxs("div", { className: "flex items-center justify-between mb-6", children: [_jsx("h2", { className: "text-2xl font-bold", children: "C\u1EA5u h\u00ECnh Server" }), _jsxs("button", { onClick: handleSave, disabled: saving, className: "flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors", children: [_jsx(Save, { size: 16 }), saving ? 'Đang lưu...' : 'Lưu'] })] }), _jsx("div", { className: "flex gap-2 mb-4", children: FILES.map(f => (_jsxs("button", { onClick: () => setFileName(f), className: `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${fileName === f ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-300'}`, children: [_jsx(FileText, { size: 14 }), f] }, f))) }), _jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl overflow-hidden", children: [_jsx("div", { className: "px-4 py-2 bg-gray-800 text-sm text-gray-400 font-medium font-mono", children: fileName }), _jsx("textarea", { value: raw, onChange: e => setRaw(e.target.value), className: "w-full h-[500px] bg-gray-950 text-gray-200 font-mono text-sm p-4 focus:outline-none resize-none" })] })] }));
}
