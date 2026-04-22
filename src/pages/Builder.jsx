import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ReactFlow, Background, Controls, MiniMap,
  applyNodeChanges, applyEdgeChanges, addEdge,
  BackgroundVariant
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Rocket, Type, Brain, Send, SquareTerminal,
  ChevronDown, Save, ArrowLeft, History, Globe, Trash2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import InputNode from '../components/nodes/InputNode';
import LLMNode from '../components/nodes/LLMNode';
import IntegrationNode from '../components/nodes/IntegrationNode';
import OutputNode from '../components/nodes/OutputNode';
import RunModal from '../components/RunModal';
import RunResultPanel from '../components/RunResultPanel';
import RunHistoryPanel from '../components/RunHistoryPanel';
import DeployModal from '../components/DeployModal';
import { pipelineAPI } from '../services/api';

const nodeTypes = {
  synapseInput: InputNode,
  synapseLLM: LLMNode,
  synapseIntegration: IntegrationNode,
  synapseOutput: OutputNode,
};

const NODE_PALETTE = [
  { type: 'synapseInput',       label: 'Input',       icon: Type,           color: 'bg-blue-50 border-blue-300 text-blue-700' },
  { type: 'synapseLLM',         label: 'LLM',         icon: Brain,          color: 'bg-yellow-50 border-yellow-300 text-yellow-700' },
  { type: 'synapseIntegration', label: 'Integration', icon: Send,           color: 'bg-red-50 border-red-300 text-red-700' },
  { type: 'synapseOutput',      label: 'Output',       icon: SquareTerminal, color: 'bg-green-50 border-green-300 text-green-700' },
];

let nodeIdCounter = 0;

export default function Builder() {
  const navigate = useNavigate();
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [pipelineName, setPipelineName] = useState('Untitled Pipeline');
  const [activeTab, setActiveTab] = useState('General');

  // Panels
  const [showRunModal, setShowRunModal]       = useState(false);
  const [showHistory, setShowHistory]         = useState(false);
  const [showDeployModal, setShowDeployModal] = useState(false);

  // State
  const [runLoading, setRunLoading]           = useState(false);
  const [runResult, setRunResult]             = useState(null);
  const [saving, setSaving]                   = useState(false);
  const [savedPipelineId, setSavedPipelineId] = useState(null);
  const [draggingNodeId, setDraggingNodeId] = useState(null);

  const reactFlowWrapper = useRef(null);
  const [rfInstance, setRfInstance] = useState(null);

  const updateNodeData = useCallback((nodeId, newData) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...node.data, ...newData } };
        }
        return node;
      })
    );
  }, [setNodes]);

  // Migrate old node types and inject onChange
  useEffect(() => {
    const typeMap = {
      input: 'synapseInput',
      output: 'synapseOutput',
      llm: 'synapseLLM',
      integration: 'synapseIntegration'
    };

    setNodes((nds) =>
      nds.map((node) => {
        let changed = false;
        let newType = node.type;
        
        if (typeMap[node.type]) {
          newType = typeMap[node.type];
          changed = true;
        }

        if (!node.data.onChange || changed) {
          return {
            ...node,
            type: newType,
            data: {
              ...node.data,
              label: node.data.label || newType,
              onChange: (key, val) => updateNodeData(node.id, { [key]: val }),
            },
          };
        }
        return node;
      })
    );
  }, [nodes.length, updateNodeData, setNodes]);

  /* ── React Flow Callbacks ── */
  const onNodesChange = useCallback((c) => setNodes((n) => applyNodeChanges(c, n)), []);
  const onEdgesChange = useCallback((c) => setEdges((e) => applyEdgeChanges(c, e)), []);
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } }, eds)),
    []
  );

  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const trashRef = useRef(null);

  const onNodeDragStart = useCallback((event, node) => {
    setDraggingNodeId(node.id);
  }, []);

  const onNodeDragStop = useCallback((event, node) => {
    if (trashRef.current) {
      const trashRect = trashRef.current.getBoundingClientRect();
      const { clientX, clientY } = event;

      // Check if drop coordinates are inside trash can bounds
      const isOverTrash = 
        clientX >= trashRect.left &&
        clientX <= trashRect.right &&
        clientY >= trashRect.top &&
        clientY <= trashRect.bottom;

      if (isOverTrash) {
        setNodes((nds) => nds.filter((n) => n.id !== node.id));
        setEdges((eds) => eds.filter((e) => e.source !== node.id && e.target !== node.id));
      }
    }
    setDraggingNodeId(null);
  }, [setNodes, setEdges]);

  const onDrop = useCallback((event) => {
    event.preventDefault();
    const type = event.dataTransfer.getData('application/reactflow');
    if (!type || !rfInstance) return;
    const position = rfInstance.screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const newId = `node_${++nodeIdCounter}`;
    setNodes((nds) => nds.concat({ 
      id: newId, 
      type, 
      position, 
      data: { 
        label: type,
        onChange: (key, val) => updateNodeData(newId, { [key]: val })
      } 
    }));
  }, [rfInstance, updateNodeData]);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const handleClearAll = () => {
    if (window.confirm('Clear the entire canvas? This cannot be undone.')) {
      setNodes([]);
      setEdges([]);
      setSavedPipelineId(null);
    }
  };

  const handleDropOnTrash = (event) => {
    event.preventDefault();
    if (draggingNodeId) {
      setNodes((nds) => nds.filter((n) => n.id !== draggingNodeId));
      setEdges((eds) => eds.filter((e) => e.source !== draggingNodeId && e.target !== draggingNodeId));
      setDraggingNodeId(null);
    }
  };

  /* ── Save ── */
  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        name: pipelineName,
        nodes: nodes.map(n => ({ id: n.id, type: n.type, config: n.data, position: n.position })),
        edges: edges.map(e => ({ id: e.id, source: e.source, target: e.target })),
      };
      const res = savedPipelineId
        ? await pipelineAPI.update(savedPipelineId, payload)
        : await pipelineAPI.create(payload);
      setSavedPipelineId(res.data._id || res.data.id || savedPipelineId);
      setRunResult({ status: 'queued', output: '✅ Pipeline saved successfully!' });
      setTimeout(() => setRunResult(null), 3000);
    } catch (err) {
      setRunResult({ status: 'error', error: err?.response?.data?.message || 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  /* ── Run ── */
  const handleRunClick = () => {
    if (!savedPipelineId) { alert('Save your pipeline first!'); return; }
    setShowRunModal(true);
  };

  const handleRunSubmit = async (inputValues) => {
    setRunLoading(true);
    try {
      const body = Object.keys(inputValues).length > 0 ? inputValues : { message: 'Hello from Synapse!' };
      const res = await pipelineAPI.run(savedPipelineId, body);
      setRunResult({ status: 'queued', runId: res.data.runId || res.data._id, output: res.data.message });
    } catch (err) {
      setRunResult({ status: 'error', error: err?.response?.data?.message || 'Run failed' });
    } finally {
      setRunLoading(false);
      setShowRunModal(false);
    }
  };

  const inputNodes = nodes.filter(n => n.type.toLowerCase().includes('input'));
  const tabs = ['General', 'LLMs', 'Integrations'];

  return (
    <div className="flex flex-col h-full w-full relative">
      {/* ── Top Bar ── */}
      <div className="flex items-center gap-3 px-4 py-2.5 bg-white border-b border-gray-200 z-10 shrink-0 flex-wrap">
        <button onClick={() => navigate('/')} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div className="h-5 w-px bg-gray-200" />

        <input
          value={pipelineName}
          onChange={(e) => setPipelineName(e.target.value)}
          className="text-sm font-semibold text-gray-700 bg-transparent border-none outline-none focus:bg-gray-50 rounded px-1 w-44"
        />
        <ChevronDown size={14} className="text-gray-400 -ml-2" />

        <div className="h-5 w-px bg-gray-200" />

        <div className="flex gap-1">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${activeTab === tab ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="h-5 w-px bg-gray-200" />

        <div className="flex gap-1.5">
          {NODE_PALETTE.map(({ type, label, icon: Icon, color }) => (
            <div
              key={type}
              draggable
              onDragStart={(e) => onDragStart(e, type)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 border rounded-lg text-xs font-medium cursor-grab active:cursor-grabbing select-none hover:shadow-sm transition-shadow ${color}`}
            >
              <Icon size={13} />
              {label}
            </div>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setShowHistory(h => !h)}
            className={`p-2 rounded-lg transition-colors border ${showHistory ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
            title="Run History"
          >
            <History size={16} />
          </button>
          <button
            onClick={() => savedPipelineId ? setShowDeployModal(true) : alert('Save your pipeline first!')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            <Globe size={14} />
            Deploy
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-60"
          >
            <Save size={14} />
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button
            onClick={handleRunClick}
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Rocket size={15} />
            Run
          </button>
        </div>
      </div>

      {/* ── Canvas ── */}
      <div ref={reactFlowWrapper} className="flex-1 relative" onDrop={onDrop} onDragOver={onDragOver}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onInit={setRfInstance}
          onNodeDragStart={onNodeDragStart}
          onNodeDragStop={onNodeDragStop}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.4 }}
        >
          <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} color="#d1d5db" />
          <Controls />
          <MiniMap nodeStrokeWidth={3} className="!rounded-xl !border !border-gray-200" />
        </ReactFlow>

        {/* ── Trash Can ── */}
        <div 
          ref={trashRef}
          className={`absolute bottom-8 right-56 z-50 p-4 rounded-full shadow-2xl transition-all duration-300 border-2 flex items-center justify-center cursor-pointer group
            ${draggingNodeId ? 'bg-red-100 border-red-500 scale-125 animate-pulse' : 'bg-white border-gray-200 hover:bg-red-50 hover:border-red-400'}
          `}
          onClick={handleClearAll}
          title="Click to clear all, Drag node here to delete"
        >
          <Trash2 
            size={24} 
            className={`${draggingNodeId ? 'text-red-600' : 'text-gray-400 group-hover:text-red-500'} transition-colors`} 
          />
        </div>

        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center text-gray-400">
              <Brain size={52} className="mx-auto mb-3 opacity-20" />
              <p className="text-sm font-medium">Drag nodes from the top bar onto the canvas</p>
              <p className="text-xs mt-1 opacity-60">Connect them to build your AI workflow</p>
            </div>
          </div>
        )}

        {/* Run Result notification */}
        <RunResultPanel result={runResult} onClose={() => setRunResult(null)} />

        {/* Run History Slide-in */}
        {showHistory && (
          <RunHistoryPanel pipelineId={savedPipelineId} onClose={() => setShowHistory(false)} />
        )}
      </div>

      {/* ── Floating Run button ── */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
        <button
          onClick={handleRunClick}
          className="flex items-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-full text-sm font-semibold shadow-2xl hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95"
        >
          <Rocket size={18} />
          Run Pipeline
        </button>
      </div>

      {/* ── Modals ── */}
      {showRunModal && (
        <RunModal
          inputNodes={inputNodes}
          onRun={handleRunSubmit}
          onClose={() => setShowRunModal(false)}
          loading={runLoading}
        />
      )}
      {showDeployModal && (
        <DeployModal
          pipelineId={savedPipelineId}
          pipelineName={pipelineName}
          onClose={() => setShowDeployModal(false)}
        />
      )}
    </div>
  );
}
