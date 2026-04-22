import { useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Send, Mail, MessageSquare, Hash, Zap } from 'lucide-react';

const PROVIDERS = {
  slack:   { label: 'Slack',   Icon: MessageSquare, border: 'border-purple-500', bg: 'bg-purple-50',  headerText: 'text-purple-700', badge: 'bg-purple-200 text-purple-800' },
  gmail:   { label: 'Gmail',   Icon: Mail,          border: 'border-rose-500',   bg: 'bg-rose-50',    headerText: 'text-rose-700',   badge: 'bg-rose-200 text-rose-800'   },
  discord: { label: 'Discord', Icon: Hash,          border: 'border-indigo-500', bg: 'bg-indigo-50',  headerText: 'text-indigo-700', badge: 'bg-indigo-200 text-indigo-800' },
};

export default function IntegrationNode({ data }) {
  const [provider, setProvider] = useState(data.provider || 'slack');
  const cfg = PROVIDERS[provider] || PROVIDERS.slack;
  const { Icon } = cfg;

  return (
    <div 
      className={`bg-white border-2 ${cfg.border} rounded-xl shadow-lg font-sans transition-all`} 
      style={{ width: 280 }}
    >
      {/* Header */}
      <div className={`${cfg.bg} px-4 py-3 flex items-center gap-2 border-b border-gray-100`}>
        <Icon size={16} className={`${cfg.headerText} shrink-0`} />
        <span className={`font-bold text-sm ${cfg.headerText}`}>{cfg.label}</span>
        <div className={`ml-auto px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-tighter ${cfg.badge}`}>
          Integration
        </div>
      </div>

      <div className="p-4 flex flex-col gap-4">
        {/* Provider */}
        <div>
          <label className="text-gray-400 font-bold uppercase text-[10px] tracking-wider block mb-1.5">Service Provider</label>
          <select
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-700 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 appearance-none"
            value={provider}
            onChange={e => {
              setProvider(e.target.value);
              data.onChange?.('provider', e.target.value);
            }}
          >
            <option value="slack">Slack Messenger</option>
            <option value="gmail">Google Gmail</option>
            <option value="discord">Discord Webhook</option>
          </select>
        </div>

        {/* Dynamic Fields */}
        {provider === 'slack' && (
          <div className="animate-in fade-in duration-300">
            <label className="text-gray-400 font-bold uppercase text-[10px] tracking-wider block mb-1.5">Slack Channel</label>
            <input 
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-400 bg-gray-50" 
              placeholder="#general" 
              defaultValue={data.channel || ''} 
              onChange={e => data.onChange?.('channel', e.target.value)}
            />
          </div>
        )}

        {provider === 'discord' && (
          <div className="animate-in fade-in duration-300">
            <label className="text-gray-400 font-bold uppercase text-[10px] tracking-wider block mb-1.5">Channel ID</label>
            <input 
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50" 
              placeholder="1234567890..." 
              defaultValue={data.channelId || ''} 
              onChange={e => data.onChange?.('channelId', e.target.value)}
            />
          </div>
        )}

        {provider === 'gmail' && (
          <div className="flex flex-col gap-3 animate-in fade-in duration-300">
            <div>
              <label className="text-gray-400 font-bold uppercase text-[10px] tracking-wider block mb-1.5">Recipient Email</label>
              <input 
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-rose-400 bg-gray-50" 
                placeholder="user@example.com" 
                defaultValue={data.to || ''} 
                onChange={e => data.onChange?.('to', e.target.value)}
              />
            </div>
            <div>
              <label className="text-gray-400 font-bold uppercase text-[10px] tracking-wider block mb-1.5">Email Subject</label>
              <input 
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-rose-400 bg-gray-50" 
                placeholder="Synapse Notification" 
                defaultValue={data.subject || ''} 
                onChange={e => data.onChange?.('subject', e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Message Content */}
        <div>
          <label className="text-gray-400 font-bold uppercase text-[10px] tracking-wider block mb-1.5">Message Content</label>
          <textarea
            rows={2}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 resize-none"
            placeholder="AI response: {{response}}"
            defaultValue={data.text || ''}
            onChange={e => data.onChange?.('text', e.target.value)}
          />
        </div>
      </div>

      <Handle 
        type="target" 
        position={Position.Left} 
        style={{ background: '#6366f1', width: 16, height: 16, border: '3px solid white', zIndex: 50 }} 
      />
    </div>
  );
}
