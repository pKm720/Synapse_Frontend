import { Handle, Position } from '@xyflow/react';
import { Type } from 'lucide-react';

export default function InputNode({ data }) {
  return (
    <div 
      className="bg-white border-2 border-blue-500 rounded-xl shadow-lg font-sans" 
      style={{ width: 280 }}
    >
      <div className="bg-blue-50 px-4 py-3 flex items-center gap-2 border-b border-blue-100">
        <Type size={16} className="text-blue-600 shrink-0" />
        <span className="font-bold text-blue-800 text-sm">Input Node</span>
      </div>
      <div className="p-4 flex flex-col gap-4">
        <div>
          <label className="text-gray-400 font-bold uppercase text-[10px] tracking-wider block mb-1.5">
            Variable Name
          </label>
          <input
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-700 text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 transition-all"
            placeholder="e.g. topic"
            value={data.fieldName || ''}
            onChange={(e) => data.onChange?.('fieldName', e.target.value)}
          />
        </div>
        <div className="flex items-center justify-between bg-blue-50/50 p-2 rounded-lg border border-blue-100/50">
          <span className="text-blue-700 font-semibold text-xs">Data Type</span>
          <span className="bg-blue-600 text-white px-2.5 py-0.5 rounded text-[10px] font-bold uppercase">Text</span>
        </div>
      </div>
      
      {/* Handles */}
      <Handle 
        type="source" 
        position={Position.Right} 
        style={{ 
          background: '#3b82f6', 
          width: 16, 
          height: 16, 
          border: '3px solid white',
          zIndex: 50
        }} 
      />
    </div>
  );
}
