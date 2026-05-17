import { useEffect, useState } from 'react';
import { apiGet } from '../../lib/api';
import type { ServerStatus } from '../../types/app';
import ServerControlPanel from './ServerControlPanel';
import ServerSetupWizard from './ServerSetupWizard';

export default function ServerPage() {
  const [status, setStatus] = useState<ServerStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStatus = async () => {
    const data = await apiGet<ServerStatus>('/server');
    setStatus(data);
    setLoading(false);
  };

  useEffect(() => { loadStatus(); }, []);

  if (loading) return <div className="text-gray-400">Đang tải...</div>;

  if (!status || status.status === 'NotInstalled') {
    return <ServerSetupWizard onInstalled={loadStatus} />;
  }

  return <ServerControlPanel status={status} onStatusChange={loadStatus} />;
}
