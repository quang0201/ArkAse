import { useEffect, useState } from 'react';
import { apiGet, apiPut } from '../../lib/api';
import { Save, FileText } from 'lucide-react';

type ConfigData = Record<string, Record<string, string>>;

const FILES = ['GameUserSettings.ini', 'Game.ini'];

export default function ConfigEditorPage() {
  const [fileName, setFileName] = useState(FILES[0]);
  const [config, setConfig] = useState<ConfigData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [raw, setRaw] = useState('');

  useEffect(() => {
    setLoading(true);
    apiGet<ConfigData>(`/config/${fileName}`).then(data => {
      setConfig(data);
      if (data) setRaw(configToText(data));
      setLoading(false);
    });
  }, [fileName]);

  const configToText = (cfg: ConfigData) =>
    Object.entries(cfg).map(([section, keys]) =>
      `[${section}]\n${Object.entries(keys).map(([k, v]) => `${k}=${v}`).join('\n')}`
    ).join('\n\n');

  const textToConfig = (text: string): ConfigData => {
    const result: ConfigData = {};
    let currentSection = '';
    for (const line of text.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const secMatch = trimmed.match(/^\[(.+)\]$/);
      if (secMatch) { currentSection = secMatch[1]; result[currentSection] = {}; continue; }
      const kvMatch = trimmed.match(/^(.+?)\s*=\s*(.+)$/);
      if (kvMatch && currentSection) result[currentSection][kvMatch[1]] = kvMatch[2];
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

  if (loading) return <div className="text-gray-400">Đang tải...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Cấu hình Server</h2>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Save size={16} />
          {saving ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        {FILES.map(f => (
          <button
            key={f}
            onClick={() => setFileName(f)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              fileName === f ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <FileText size={14} />
            {f}
          </button>
        ))}
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-4 py-2 bg-gray-800 text-sm text-gray-400 font-medium font-mono">{fileName}</div>
        <textarea
          value={raw}
          onChange={e => setRaw(e.target.value)}
          className="w-full h-[500px] bg-gray-950 text-gray-200 font-mono text-sm p-4 focus:outline-none resize-none"
        />
      </div>
    </div>
  );
}
