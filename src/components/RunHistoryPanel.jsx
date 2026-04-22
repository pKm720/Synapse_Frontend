import { useState, useEffect } from 'react';
import { X, CheckCircle2, XCircle, Clock, ChevronRight, Loader2 } from 'lucide-react';
import { runAPI } from '../services/api';

const STATUS_CONFIG = {
  completed: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50', label: 'Completed' },
  failed:    { icon: XCircle,      color: 'text-red-500',   bg: 'bg-red-50',   label: 'Failed'    },
  running:   { icon: Loader2,      color: 'text-indigo-500',bg: 'bg-indigo-50',label: 'Running'   },
  queued:    { icon: Clock,        color: 'text-yellow-500',bg: 'bg-yellow-50',label: 'Queued'    },
};

function RunRow({ run, onClick }) {
  const cfg = STATUS_CONFIG[run.status] || STATUS_CONFIG.queued;
  const Icon = cfg.icon;
  const date = new Date(run.createdAt);

  return (
    <button
      onClick={() => onClick(run)}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-100 last:border-0 group"
    >
      <div className={`p-1.5 rounded-lg ${cfg.bg} shrink-0`}>
        <Icon size={14} className={`${cfg.color} ${run.status === 'running' ? 'animate-spin' : ''}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">Run #{run._id?.slice(-6) || '------'}</p>
        <p className="text-xs text-gray-400">{date.toLocaleString()}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
        <ChevronRight size={14} className="text-gray-300 group-hover:text-gray-500 transition-colors" />
      </div>
    </button>
  );
}

function RunDetail({ run, onBack }) {
  const steps = run.steps || [];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
        <button onClick={onBack} className="text-xs text-indigo-600 hover:underline">← Back</button>
        <span className="text-sm font-semibold text-gray-800 truncate">Run #{run._id?.slice(-6)}</span>
      </div>
      <div className="flex-1 overflow-y-auto">
        {steps.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-gray-400">No step data recorded yet.</div>
        ) : (
          steps.map((step, i) => {
            const success = step.status === 'success';
            return (
              <div key={i} className="px-4 py-3 border-b border-gray-100">
                <div className="flex items-center gap-2 mb-2">
                  {success ? <CheckCircle2 size={13} className="text-green-500" /> : <XCircle size={13} className="text-red-500" />}
                  <span className="text-xs font-semibold text-gray-700">{step.nodeId || `Step ${i + 1}`}</span>
                  <span className={`ml-auto text-[10px] font-medium px-1.5 py-0.5 rounded-full ${success ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                    {step.status}
                  </span>
                </div>
                {step.output && (
                  <pre className="text-[11px] text-gray-600 bg-gray-50 border border-gray-100 rounded-lg p-2 whitespace-pre-wrap max-h-24 overflow-y-auto">
                    {typeof step.output === 'object' ? JSON.stringify(step.output, null, 2) : step.output}
                  </pre>
                )}
                {step.error && (
                  <p className="text-[11px] text-red-500 bg-red-50 rounded-lg p-2 mt-1">{step.error}</p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default function RunHistoryPanel({ pipelineId, onClose }) {
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRun, setSelectedRun] = useState(null);

  useEffect(() => {
    if (!pipelineId) return;
    setLoading(true);
    runAPI.list(pipelineId)
      .then(res => setRuns(res.data || []))
      .catch(() => setRuns([]))
      .finally(() => setLoading(false));
  }, [pipelineId]);

  return (
    <div className="absolute right-0 top-0 h-full w-80 bg-white border-l border-gray-200 shadow-2xl z-30 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 shrink-0">
        <h3 className="font-bold text-sm text-gray-900">Run History</h3>
        <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
          <X size={16} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {selectedRun ? (
          <RunDetail run={selectedRun} onBack={() => setSelectedRun(null)} />
        ) : loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={22} className="text-indigo-500 animate-spin" />
          </div>
        ) : runs.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <Clock size={36} className="mx-auto mb-3 text-gray-200" />
            <p className="text-sm text-gray-400 font-medium">No runs yet</p>
            <p className="text-xs text-gray-300 mt-1">Save and run your pipeline to see history here.</p>
          </div>
        ) : (
          runs.map(run => <RunRow key={run._id} run={run} onClick={setSelectedRun} />)
        )}
      </div>
    </div>
  );
}
