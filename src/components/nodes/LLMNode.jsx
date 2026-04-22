import { Handle, Position } from '@xyflow/react';
import { Brain, Zap } from 'lucide-react';

const GROQ_MODELS = [
  { value: 'llama-3.3-70b-versatile',  label: 'Groq · Llama 3.3 70B' },
  { value: 'llama-3.1-8b-instant',     label: 'Groq · Llama 3.1 8B' },
  { value: 'llama3-groq-70b-8192-tool-use-preview', label: 'Groq · Llama 70B (Tools)' },
  { value: 'mixtral-8x7b-32768',       label: 'Groq · Mixtral 8x7B' },
];

export default function LLMNode({ data }) {
  return (
    <div 
      className="bg-white border-2 border-amber-400 rounded-xl shadow-lg font-sans" 
      style={{ width: 300 }}
    >
      {/* Header */}
      <div className="bg-amber-50 px-4 py-3 flex items-center gap-2 border-b border-amber-100">
        <Brain size={16} className="text-amber-500 shrink-0" />
        <span className="font-bold text-amber-800 text-sm">LLM Processor</span>
        <div className="ml-auto flex items-center gap-1 bg-amber-200/50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
          <Zap size={10} fill="currentColor" />
          <span className="text-[9px] font-black uppercase tracking-tighter">Groq AI</span>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-4">
        {/* Model */}
        <div>
          <label className="text-gray-400 font-bold uppercase text-[10px] tracking-wider block mb-1.5">Groq Intelligence Model</label>
          <select
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-700 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 bg-gray-50 transition-all appearance-none"
            defaultValue={data.model || GROQ_MODELS[0].value}
            onChange={(e) => data.onChange?.('model', e.target.value)}
          >
            {GROQ_MODELS.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>

        {/* System Prompt */}
        <div>
          <label className="text-gray-400 font-bold uppercase text-[10px] tracking-wider block mb-1.5">System Instructions</label>
          <textarea
            rows={2}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-700 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 bg-gray-50 resize-none transition-all"
            placeholder="e.g. You are a helpful assistant..."
            defaultValue={data.system || ''}
            onChange={(e) => data.onChange?.('system', e.target.value)}
          />
        </div>

        {/* User Prompt */}
        <div>
          <label className="text-gray-400 font-bold uppercase text-[10px] tracking-wider block mb-1.5">Prompt Template</label>
          <textarea
            rows={3}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-700 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 bg-gray-50 resize-none transition-all"
            placeholder="Summarize this: {{input}}"
            defaultValue={data.promptTemplate || ''}
            onChange={(e) => data.onChange?.('promptTemplate', e.target.value)}
          />
        </div>
      </div>

      <Handle 
        type="target" 
        position={Position.Left}  
        style={{ background: '#f59e0b', width: 16, height: 16, border: '3px solid white', zIndex: 50 }} 
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        style={{ background: '#f59e0b', width: 16, height: 16, border: '3px solid white', zIndex: 50 }} 
      />
    </div>
  );
}
