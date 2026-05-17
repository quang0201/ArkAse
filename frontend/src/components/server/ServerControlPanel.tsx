import { useState, useEffect, useRef } from 'react';
import { apiPost, apiGet } from '../../lib/api';
import { onServerLog, onServerStatus, offServerLog, offServerStatus } from '../../lib/ws';
import type { ServerStatus } from '../../types/app';
import { Play, Square, RotateCw } from 'lucide-react';

interface Props {
  status: ServerStatus;
  onStatusChange: () => void;
}

export default function ServerControlPanel({ status, onStatusChange }: Props) {
  const [logs, setLogs] = useState<string[]>([]);
  const [actionLoading, setActionLoading] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiGet<string[]>('/server/log').then(data => { if (data) setLogs(data); });
    const logHandler = (data: { line: string }) => setLogs(prev => [...prev.slice(-300), data.line]);
    const statusHandler = () => onStatusChange();
    onServerLog(logHandler);
    onServerStatus(statusHandler);
    return () => { offServerLog(logHandler as (...args: unknown[]) => void); offServerStatus(statusHandler as (...args: unknown[]) => void); };
  }, [onStatusChange]);

  useEffect(() => {
    logRef.current?.scrollTo(0, logRef.current.scrollHeight);
  }, [logs]);

  const handleAction = async (action: string) => {
    setActionLoading(true);
    await apiPost(`/server/${action}`);
    setActionLoading(false);
  };

  const isRunning = status.status === 'Running';
  const isStopped = status.status === 'Stopped';
  const isTransitioning = status.status === 'Starting' || status.status === 'Stopping';

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Điều khiển Server</h2>
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-4">
        <div className="flex items-center gap-4 mb-4">
          <div className={`w-3 h-3 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse' : isTransitioning ? 'bg-yellow-400 animate-pulse' : 'bg-red-400'}`} />
          <span className="text-lg font-medium">{status.name}</span>
          <span className="text-sm text-gray-500 ml-auto">{status.status}</span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => handleAction('start')}
            disabled={!isStopped || actionLoading}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Play size={16} /> Start
          </button>
          <button
            onClick={() => handleAction('stop')}
            disabled={!isRunning || actionLoading}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Square size={16} /> Stop
          </button>
          <button
            onClick={() => handleAction('restart')}
            disabled={!isRunning || actionLoading}
            className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <RotateCw size={16} /> Restart
          </button>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-4 py-2 bg-gray-800 text-sm text-gray-400 font-medium">Console</div>
        <div ref={logRef} className="p-4 h-80 overflow-y-auto font-mono text-sm text-gray-300">
          {logs.length === 0 ? (
            <p className="text-gray-600">Chưa có log. Nhấn Start để khởi động server.</p>
          ) : (
            logs.map((l, i) => <div key={i}>{l}</div>)
          )}
        </div>
      </div>
    </div>
  );
}
