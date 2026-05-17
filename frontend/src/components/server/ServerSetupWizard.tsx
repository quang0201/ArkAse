import { useState, useEffect } from 'react';
import { apiPost } from '../../lib/api';
import { onJobProgress, offJobProgress } from '../../lib/ws';
import { Download, CheckCircle, AlertCircle } from 'lucide-react';

interface Props {
  onInstalled: () => void;
}

const steps = ['Cài đặt SteamCMD', 'Tải ARK Server', 'Kiểm tra'];

export default function ServerSetupWizard({ onInstalled }: Props) {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    const handler = (data: { progress: number; message: string }) => {
      setProgress(data.progress);
      setMessage(data.message);
      if (data.progress >= 30) setStep(1);
      if (data.progress >= 90) setStep(2);
      if (data.progress >= 100) {
        setTimeout(() => onInstalled(), 1000);
      }
    };
    onJobProgress(handler);
    return () => { offJobProgress(handler as (...args: unknown[]) => void); };
  }, [onInstalled]);

  const handleInstall = async () => {
    setInstalling(true);
    setError('');
    try {
      await apiPost('/server/install', { mapName: 'TheIsland_WP' });
    } catch {
      setError('Lỗi cài đặt. Thử lại.');
      setInstalling(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">Cài đặt ARK Server</h2>
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          {steps.map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                i < step ? 'bg-emerald-600 text-white' :
                i === step && installing ? 'bg-emerald-600 text-white animate-pulse' :
                'bg-gray-800 text-gray-500'
              }`}>
                {i < step ? <CheckCircle size={16} /> : i + 1}
              </div>
              <span className={`text-sm ${i <= step ? 'text-gray-200' : 'text-gray-600'}`}>{label}</span>
            </div>
          ))}
        </div>

        {installing && (
          <div className="mb-4">
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-600 transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-sm text-gray-400 mt-2">{message}</p>
          </div>
        )}

        {error && (
          <div className="bg-red-900/30 text-red-400 text-sm p-3 rounded-lg mb-4 border border-red-800 flex items-center gap-2">
            <AlertCircle size={16} />{error}
          </div>
        )}

        {!installing && (
          <button
            onClick={handleInstall}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 rounded-lg transition-colors"
          >
            <Download size={18} />
            Bắt đầu cài đặt
          </button>
        )}
      </div>
    </div>
  );
}
