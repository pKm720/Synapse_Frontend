import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Clock, Play, Trash2, Network, Loader2, AlertCircle } from 'lucide-react';
import { pipelineAPI } from '../services/api';

const STATUS_COLORS = {
  active:    'bg-green-100 text-green-700',
  draft:     'bg-gray-100 text-gray-600',
  scheduled: 'bg-blue-100 text-blue-700',
  failed:    'bg-red-100 text-red-600',
};

function PipelineCard({ pipeline, onDelete, onRun }) {
  const navigate = useNavigate();
  const status = pipeline.status || 'draft';

  return (
    <div
      onClick={() => navigate(`/pipeline/${pipeline._id}`)}
      className="bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer group relative"
    >
      {/* Status badge */}
      <div className="flex justify-between items-start mb-3">
        <div className="p-2.5 bg-indigo-50 rounded-xl">
          <Network size={20} className="text-indigo-500" />
        </div>
        <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${STATUS_COLORS[status] || STATUS_COLORS.draft}`}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </div>

      {/* Name */}
      <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors mb-1 truncate">
        {pipeline.name}
      </h3>
      <p className="text-xs text-gray-400 mb-4">
        {pipeline.nodes?.length || 0} nodes · {pipeline.edges?.length || 0} edges
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-gray-400">
          <Clock size={12} />
          {pipeline.updatedAt ? new Date(pipeline.updatedAt).toLocaleDateString() : 'Just created'}
        </span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => onRun(pipeline._id)}
            className="p-1.5 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Quick run"
          >
            <Play size={14} />
          </button>
          <button
            onClick={() => onDelete(pipeline._id)}
            className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [pipelines, setPipelines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPipelines = () => {
    setLoading(true);
    setError(null);
    pipelineAPI.list()
      .then(res => setPipelines(res.data || []))
      .catch(err => setError(err?.response?.data?.message || 'Failed to load pipelines. Is the backend running?'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPipelines(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this pipeline?')) return;
    await pipelineAPI.delete(id).catch(console.error);
    fetchPipelines();
  };

  const handleQuickRun = async (id) => {
    await pipelineAPI.run(id, { message: 'Quick run from Dashboard' }).catch(console.error);
    alert('Pipeline queued! Check your integrations.');
  };

  return (
    <div className="p-8 w-full h-full overflow-y-auto">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Pipelines</h1>
          <p className="text-sm text-gray-500 mt-1">Build, run and automate your AI workflows.</p>
        </div>
        <button
          onClick={() => navigate('/pipeline/new')}
          className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm font-medium text-sm"
        >
          <Plus size={18} />
          New Pipeline
        </button>
      </div>

      {/* States */}
      {loading && (
        <div className="flex items-center justify-center h-48">
          <Loader2 size={28} className="text-indigo-500 animate-spin" />
        </div>
      )}

      {error && !loading && (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <AlertCircle size={36} className="text-red-300" />
          <p className="text-sm text-red-500 font-medium">{error}</p>
          <button onClick={fetchPipelines} className="text-sm text-indigo-600 hover:underline">Retry</button>
        </div>
      )}

      {!loading && !error && pipelines.length === 0 && (
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <div className="p-5 bg-indigo-50 rounded-2xl">
            <Network size={40} className="text-indigo-300" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-gray-700">No pipelines yet</p>
            <p className="text-sm text-gray-400 mt-1">Create your first workflow to get started.</p>
          </div>
          <button
            onClick={() => navigate('/pipeline/new')}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-indigo-700 transition-colors font-medium text-sm"
          >
            <Plus size={18} />
            Create Pipeline
          </button>
        </div>
      )}

      {!loading && !error && pipelines.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {pipelines.map(p => (
            <PipelineCard key={p._id} pipeline={p} onDelete={handleDelete} onRun={handleQuickRun} />
          ))}
        </div>
      )}
    </div>
  );
}
