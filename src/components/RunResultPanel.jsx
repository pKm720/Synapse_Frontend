import { CheckCircle, XCircle, Clock } from 'lucide-react';

export default function RunResultPanel({ result, onClose }) {
  if (!result) return null;

  const { status, runId, output, error } = result;
  const success = status === 'queued' || status === 'completed';

  return (
    <div className="absolute right-4 top-16 z-30 w-80 bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden">
      {/* Header */}
      <div className={`px-4 py-3 flex items-center gap-3 ${success ? 'bg-green-50 border-b border-green-100' : 'bg-red-50 border-b border-red-100'}`}>
        {success ? (
          <CheckCircle size={20} className="text-green-500 shrink-0" />
        ) : (
          <XCircle size={20} className="text-red-500 shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <p className={`font-semibold text-sm ${success ? 'text-green-800' : 'text-red-800'}`}>
            {success ? 'Pipeline Queued!' : 'Pipeline Failed'}
          </p>
          {runId && <p className="text-xs text-gray-500 truncate">Run ID: {runId}</p>}
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none shrink-0">×</button>
      </div>

      {/* Body */}
      <div className="px-4 py-3">
        {success && (
          <div className="flex items-center gap-2 text-xs text-indigo-600 bg-indigo-50 rounded-lg px-3 py-2 mb-3">
            <Clock size={13} />
            Worker is processing your pipeline in the background...
          </div>
        )}
        {output && (
          <div>
            <p className="text-xs text-gray-500 font-medium mb-1">Output</p>
            <pre className="bg-gray-50 border border-gray-200 rounded-lg p-2 text-xs text-gray-700 whitespace-pre-wrap max-h-40 overflow-y-auto">
              {typeof output === 'object' ? JSON.stringify(output, null, 2) : output}
            </pre>
          </div>
        )}
        {error && (
          <div>
            <p className="text-xs text-red-500 font-medium mb-1">Error</p>
            <p className="text-xs text-red-700 bg-red-50 rounded-lg p-2">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
