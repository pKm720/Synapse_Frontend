import { X, Rocket } from 'lucide-react';
import { useState } from 'react';

export default function RunModal({ inputNodes, onRun, onClose, loading }) {
  const [values, setValues] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    onRun(values);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Run Pipeline</h2>
            <p className="text-sm text-gray-500 mt-0.5">Fill in inputs to start execution</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Inputs */}
        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4">
          {inputNodes.length === 0 ? (
            <div className="text-sm text-gray-500 py-4 text-center">
              No input fields needed. Pipeline will run with default data.
            </div>
          ) : (
            inputNodes.map((node) => {
              const fieldName = node.data?.fieldName || node.id;
              return (
                <div key={node.id}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {fieldName}
                    <span className="ml-2 text-xs text-blue-500 font-normal bg-blue-50 px-1.5 py-0.5 rounded">Input Node</span>
                  </label>
                  <textarea
                    rows={3}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none bg-gray-50"
                    placeholder={`Enter ${fieldName}...`}
                    value={values[fieldName] || ''}
                    onChange={(e) => setValues({ ...values, [fieldName]: e.target.value })}
                  />
                </div>
              );
            })
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Rocket size={17} />
                Launch Pipeline
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
