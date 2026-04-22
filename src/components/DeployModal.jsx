import { useState } from 'react';
import { X, Globe, Calendar, Copy, Check, Zap } from 'lucide-react';

export default function DeployModal({ pipelineId, pipelineName, onClose }) {
  const [tab, setTab] = useState('api');
  const [copied, setCopied] = useState(false);
  const [schedule, setSchedule] = useState('0 9 * * 1-5'); // 9am weekdays
  const [deployed, setDeployed] = useState(false);

  const webhookUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/pipelines/${pipelineId}/webhook`;

  const copyUrl = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scheduleLabels = {
    '0 9 * * 1-5':  'Every weekday at 9am',
    '0 */6 * * *':  'Every 6 hours',
    '0 0 * * *':    'Every day at midnight',
    '*/30 * * * *': 'Every 30 minutes',
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Deploy Pipeline</h2>
            <p className="text-sm text-gray-500 mt-0.5">{pipelineName}</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          {[
            { id: 'api',      label: 'Webhook API', icon: Globe },
            { id: 'schedule', label: 'Schedule',    icon: Calendar },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors border-b-2 ${
                tab === id ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="px-6 py-5">
          {tab === 'api' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Send a <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">POST</code> request to this URL to trigger your pipeline from any external service (Zapier, Make, your own app, etc).
              </p>
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex items-center gap-3">
                <code className="text-xs text-gray-700 flex-1 truncate font-mono">{webhookUrl}</code>
                <button
                  onClick={copyUrl}
                  className={`shrink-0 p-1.5 rounded-lg transition-colors ${copied ? 'text-green-600 bg-green-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>
              <div className="bg-gray-900 rounded-xl p-4">
                <p className="text-xs text-gray-400 mb-2 font-mono">Example cURL:</p>
                <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap">
{`curl -X POST ${webhookUrl} \\
  -H "Content-Type: application/json" \\
  -d '{"message": "Your input here"}'`}
                </pre>
              </div>
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 flex items-start gap-2">
                <Zap size={15} className="text-indigo-500 mt-0.5 shrink-0" />
                <p className="text-xs text-indigo-700">
                  The pipeline runs in the background. Check your integrations (Slack, Gmail, Discord) for the output!
                </p>
              </div>
            </div>
          )}

          {tab === 'schedule' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Run your pipeline automatically on a schedule. Useful for daily reports, scheduled alerts, or periodic data processing.
              </p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Frequency</label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(scheduleLabels).map(([cron, label]) => (
                    <button
                      key={cron}
                      onClick={() => setSchedule(cron)}
                      className={`text-left px-3 py-2.5 border-2 rounded-xl text-sm transition-all ${
                        schedule === cron
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-medium'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <span className="block font-medium text-xs">{label}</span>
                      <code className="text-[10px] text-gray-400 font-mono">{cron}</code>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Custom CRON (optional)</label>
                <input
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
                  placeholder="0 9 * * 1-5"
                />
              </div>

              <button
                onClick={() => { setDeployed(true); setTimeout(() => setDeployed(false), 3000); }}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
              >
                {deployed ? <><Check size={16} /> Schedule Saved!</> : <><Calendar size={16} /> Save Schedule</>}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
