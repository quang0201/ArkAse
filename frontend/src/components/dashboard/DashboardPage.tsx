import { useEffect, useState } from 'react';
import { apiGet } from '../../lib/api';
import { onServerStatus } from '../../lib/ws';
import type { ServerStatus } from '../../types/app';
import { Server, Activity, Cpu } from 'lucide-react';

export default function DashboardPage() {
  const [status, setStatus] = useState<ServerStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet<ServerStatus>('/server').then(data => {
      if (data) setStatus(data);
      setLoading(false);
    });

    const handler = (data: { status: string }) => {
      setStatus(prev => prev ? { ...prev, status: data.status as ServerStatus['status'] } : null);
    };
    onServerStatus(handler);
  }, []);

  if (loading) return <div className="text-gray-400">Đang tải...</div>;

  const statusColor: Record<string, string> = {
    NotInstalled: 'text-gray-400',
    Stopped: 'text-red-400',
    Starting: 'text-yellow-400',
    Running: 'text-emerald-400',
    Stopping: 'text-orange-400'
  };

  const statusLabel: Record<string, string> = {
    NotInstalled: 'Chưa cài đặt',
    Stopped: 'Đã dừng',
    Starting: 'Đang khởi động',
    Running: 'Đang chạy',
    Stopping: 'Đang dừng'
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>
      {!status ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center">
          <Server size={48} className="mx-auto text-gray-600 mb-4" />
          <p className="text-gray-400 text-lg mb-2">Chưa có server nào được cài đặt</p>
          <p className="text-gray-500 text-sm">Vào mục Server để bắt đầu cài đặt</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Server size={20} className="text-emerald-400" />
              <span className="text-gray-400 text-sm">Trạng thái</span>
            </div>
            <p className={`text-2xl font-bold ${statusColor[status.status]}`}>
              {statusLabel[status.status]}
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Activity size={20} className="text-emerald-400" />
              <span className="text-gray-400 text-sm">Tên server</span>
            </div>
            <p className="text-2xl font-bold text-white">{status.name}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Cpu size={20} className="text-emerald-400" />
              <span className="text-gray-400 text-sm">Phiên bản</span>
            </div>
            <p className="text-2xl font-bold text-white">{status.version ?? '-'}</p>
          </div>
        </div>
      )}
    </div>
  );
}
