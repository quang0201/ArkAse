import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { apiGet } from '../../lib/api';
import ServerControlPanel from './ServerControlPanel';
import ServerSetupWizard from './ServerSetupWizard';
export default function ServerPage() {
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const loadStatus = async () => {
        const data = await apiGet('/server');
        setStatus(data);
        setLoading(false);
    };
    useEffect(() => { loadStatus(); }, []);
    if (loading)
        return _jsx("div", { className: "text-gray-400", children: "\u0110ang t\u1EA3i..." });
    if (!status || status.status === 'NotInstalled') {
        return _jsx(ServerSetupWizard, { onInstalled: loadStatus });
    }
    return _jsx(ServerControlPanel, { status: status, onStatusChange: loadStatus });
}
