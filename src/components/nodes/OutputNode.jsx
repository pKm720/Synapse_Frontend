import { Handle, Position } from '@xyflow/react';
import { SquareTerminal } from 'lucide-react';

export default function OutputNode({ data }) {
  return (
    <div 
      className="bg-white border-2 border-green-500 rounded-xl shadow-lg font-sans" 
      style={{ width: 280 }}
    >
      <div className="bg-green-50 px-4 py-3 flex items-center gap-2 border-b border-green-100">
        <SquareTerminal size={16} className="text-green-600 shrink-0" />
        <span className="font-bold text-green-800 text-sm">Output Node</span>
      </div>
      <div className="p-4">
        <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-4 text-center">
          <p className="text-gray-400 text-xs font-medium leading-relaxed italic">
            Pipeline output will be rendered here upon successful execution.
          </p>
        </div>
        
        {data.result && (
          <div className="mt-4 animate-in fade-in slide-in-from-top-2">
             <label className="text-gray-400 font-bold uppercase text-[10px] tracking-wider block mb-1.5">
              Result Data
            </label>
            <div className="bg-gray-900 text-green-400 rounded-xl p-3 text-xs font-mono break-words max-h-40 overflow-y-auto shadow-inner">
              {typeof data.result === 'object' 
                ? JSON.stringify(data.result, null, 2) 
                : data.result}
            </div>
          </div>
        )}
      </div>

      {/* Handles */}
      <Handle 
        type="target" 
        position={Position.Left} 
        style={{ 
          background: '#22c55e', 
          width: 16, 
          height: 16, 
          border: '3px solid white',
          zIndex: 50
        }} 
      />
    </div>
  );
}
