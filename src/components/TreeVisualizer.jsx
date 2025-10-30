import { useCallback, useEffect, useState, useRef, useMemo } from 'react';
import ReactFlow, {
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MiniMap,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Download, ZoomIn, ZoomOut, Maximize, Copy, Check } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { jsonToNodesAndEdges, searchNodeByPath, updateNodeColors } from '../utils/jsonToTree';
import { toPng } from 'html-to-image';

function TreeVisualizer({ data, searchPath, onNodeHighlight }) {
  const { darkMode } = useTheme();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [copiedPath, setCopiedPath] = useState(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const reactFlowWrapper = useRef(null);
  const lastSearchPathRef = useRef('');
  const nodesRef = useRef([]);
  const hoverTimeoutRef = useRef(null);

  // Initialize tree from JSON data
  useEffect(() => {
    if (data) {
      const { nodes: newNodes, edges: newEdges } = jsonToNodesAndEdges(data);
      setNodes(newNodes);
      setEdges(newEdges);
      nodesRef.current = newNodes;
      lastSearchPathRef.current = '';
    }
  }, [data, setNodes, setEdges]);

  // Keep nodesRef in sync
  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  // Update colors when dark mode changes
  useEffect(() => {
    if (nodes.length > 0) {
      const updatedNodes = updateNodeColors(nodes, darkMode);
      setNodes(updatedNodes);
    }
  }, [darkMode]);

  // Handle search and highlighting
  useEffect(() => {
    // Only process if search path changed and we have nodes
    if (searchPath && nodesRef.current.length > 0 && searchPath !== lastSearchPathRef.current) {
      lastSearchPathRef.current = searchPath;
      
      const nodeId = searchNodeByPath(nodesRef.current, searchPath);
      
      if (nodeId) {
        // Highlight the node
        setNodes((nds) =>
          nds.map((node) => ({
            ...node,
            className: node.id === nodeId ? 'highlighted' : '',
          }))
        );

        // Center the view on the highlighted node
        const node = nodesRef.current.find((n) => n.id === nodeId);
        if (node && reactFlowInstance) {
          reactFlowInstance.setCenter(node.position.x + 75, node.position.y + 30, {
            zoom: 1.2,
            duration: 800,
          });
        }

        onNodeHighlight(nodeId, true);
      } else {
        // Clear highlights
        setNodes((nds) =>
          nds.map((node) => ({
            ...node,
            className: '',
          }))
        );
        onNodeHighlight(null, false);
      }
    }
  }, [searchPath, reactFlowInstance, onNodeHighlight, setNodes]);

  // Handle node click - copy path
  const onNodeClick = useCallback((event, node) => {
    const path = node.data.fullPath;
    navigator.clipboard.writeText(path).then(() => {
      setCopiedPath(node.id);
      setTimeout(() => setCopiedPath(null), 2000);
    });
  }, []);

  // Handle node hover
  const onNodeMouseEnter = useCallback((event, node) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setHoveredNode(node);
  }, []);

  const onNodeMouseLeave = useCallback(() => {
    // Add a small delay to ensure smooth transition
    hoverTimeoutRef.current = setTimeout(() => {
      setHoveredNode(null);
    }, 100);
  }, []);

  // Handle pane click to clear hover
  const onPaneClick = useCallback(() => {
    setHoveredNode(null);
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  // Handle ReactFlow initialization
  const onInit = useCallback((instance) => {
    setReactFlowInstance(instance);
  }, []);

  // Zoom controls
  const handleZoomIn = useCallback((event) => {
    event?.stopPropagation();
    event?.preventDefault();
    if (reactFlowInstance) {
      reactFlowInstance.zoomIn({ duration: 300 });
    } else {
      console.warn('React Flow instance not available');
    }
  }, [reactFlowInstance]);

  const handleZoomOut = useCallback((event) => {
    event?.stopPropagation();
    event?.preventDefault();
    if (reactFlowInstance) {
      reactFlowInstance.zoomOut({ duration: 300 });
    } else {
      console.warn('React Flow instance not available');
    }
  }, [reactFlowInstance]);

  const handleFitView = useCallback((event) => {
    event?.stopPropagation();
    event?.preventDefault();
    if (reactFlowInstance) {
      reactFlowInstance.fitView({ padding: 0.2, duration: 300 });
    } else {
      console.warn('React Flow instance not available');
    }
  }, [reactFlowInstance]);

  // Download tree as image
  const handleDownloadImage = () => {
    if (reactFlowWrapper.current) {
      toPng(reactFlowWrapper.current, {
        filter: (node) => {
          // Exclude controls and other UI elements
          if (
            node?.classList?.contains('react-flow__controls') ||
            node?.classList?.contains('react-flow__minimap') ||
            node?.classList?.contains('react-flow__panel')
          ) {
            return false;
          }
          return true;
        },
      }).then((dataUrl) => {
        const link = document.createElement('a');
        link.download = 'json-tree.png';
        link.href = dataUrl;
        link.click();
      }).catch((err) => {
        console.error('Error downloading image:', err);
      });
    }
  };

  // Custom node component with tooltip
  const nodeTypes = {};

  return (
    <div ref={reactFlowWrapper} className="w-full h-full bg-gray-50 dark:bg-gray-900">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onNodeMouseEnter={onNodeMouseEnter}
        onNodeMouseLeave={onNodeMouseLeave}
        onPaneClick={onPaneClick}
        onInit={onInit}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={2}
        panOnDrag
        panOnScroll
        zoomOnScroll
        zoomOnPinch
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: false,
          style: { stroke: darkMode ? '#6b7280' : '#9ca3af', strokeWidth: 2 },
        }}
        nodeTypes={nodeTypes}
      >
        <Background 
          color={darkMode ? '#4b5563' : '#e5e7eb'} 
          gap={16} 
          size={1} 
        />
        
        <Controls 
          showInteractive={false}
          className="bg-white dark:bg-gray-800 shadow-lg"
        />
        
        <MiniMap
          nodeColor={(node) => {
            if (node.className?.includes('highlighted')) return '#eab308';
            return node.style?.background || '#94a3b8';
          }}
          maskColor={darkMode ? 'rgba(17, 24, 39, 0.8)' : 'rgba(255, 255, 255, 0.8)'}
          className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
        />

        {/* Custom Controls Panel */}
        <Panel position="top-right" className="flex gap-1 lg:gap-2 bg-white dark:bg-gray-800 p-1 lg:p-2 rounded-md lg:rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-1.5 lg:p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn size={16} className="lg:w-5 lg:h-5 text-gray-700 dark:text-gray-300" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-1.5 lg:p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut size={16} className="lg:w-5 lg:h-5 text-gray-700 dark:text-gray-300" />
          </button>
          <button
            type="button"
            onClick={handleFitView}
            className="p-1.5 lg:p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors cursor-pointer"
            title="Fit View"
          >
            <Maximize size={16} className="lg:w-5 lg:h-5 text-gray-700 dark:text-gray-300" />
          </button>
          <div className="w-px bg-gray-300 dark:bg-gray-600" />
          <button
            type="button"
            onClick={handleDownloadImage}
            className="p-1.5 lg:p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors cursor-pointer"
            title="Download as Image"
          >
            <Download size={16} className="lg:w-5 lg:h-5 text-gray-700 dark:text-gray-300" />
          </button>
        </Panel>

        {/* Node Info Panel */}
        <Panel position="bottom-left" className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-w-md">
          <div className="flex items-start gap-2">
            <Copy size={16} className="text-gray-500 dark:text-gray-400 mt-1 flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Hover nodes to see details • Click to copy path • Drag to pan
              </p>
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <span className="inline-block w-3 h-3 rounded bg-blue-200 dark:bg-blue-800 border-2 border-blue-500"></span>
                <span>Object</span>
                <span className="inline-block w-3 h-3 rounded bg-green-200 dark:bg-green-800 border-2 border-green-500 ml-2"></span>
                <span>Array</span>
                <span className="inline-block w-3 h-3 rounded bg-orange-200 dark:bg-orange-800 border-2 border-orange-500 ml-2"></span>
                <span>Primitive</span>
              </div>
            </div>
          </div>
        </Panel>

        {/* Copied notification */}
        {copiedPath && (
          <Panel position="top-center" className="bg-green-500 text-white px-2 py-1.5 lg:px-4 lg:py-2 rounded-md lg:rounded-lg shadow-lg flex items-center gap-1.5 lg:gap-2" style={{ zIndex: 50, pointerEvents: 'none' }}>
            <Check size={14} className="lg:w-[18px] lg:h-[18px]" />
            <span className="text-xs lg:text-base font-medium">Path copied to clipboard!</span>
          </Panel>
        )}

        {/* Hover Information Panel */}
        {hoveredNode && (
          <Panel position="top-left" className="bg-white dark:bg-gray-800 p-2 lg:p-4 rounded-md lg:rounded-lg shadow-xl border border-blue-500 lg:border-2 dark:border-blue-400 max-w-[90vw] lg:max-w-lg" style={{ zIndex: 10, pointerEvents: 'none' }}>
            <div className="space-y-1 lg:space-y-2">
              <div className="flex items-center gap-1.5 lg:gap-2 mb-1 lg:mb-2">
                <div className={`w-2 h-2 lg:w-3 lg:h-3 rounded ${
                  hoveredNode.data.type === 'object' ? 'bg-blue-500' :
                  hoveredNode.data.type === 'array' ? 'bg-green-500' :
                  'bg-orange-500'
                }`}></div>
                <h3 className="text-xs lg:text-sm font-bold text-gray-800 dark:text-gray-100 uppercase">
                  {hoveredNode.data.type}
                </h3>
              </div>
              
              <div className="border-t border-gray-200 dark:border-gray-700 pt-1 lg:pt-2">
                <p className="text-[10px] lg:text-xs text-gray-500 dark:text-gray-400 font-semibold mb-0.5 lg:mb-1">Path:</p>
                <p className="text-xs lg:text-sm font-mono text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-gray-900 px-1.5 py-0.5 lg:px-2 lg:py-1 rounded break-all">
                  {hoveredNode.data.fullPath}
                </p>
              </div>

              {hoveredNode.data.type === 'primitive' && (
                <div className="border-t border-gray-200 dark:border-gray-700 pt-1 lg:pt-2">
                  <p className="text-[10px] lg:text-xs text-gray-500 dark:text-gray-400 font-semibold mb-0.5 lg:mb-1">Value:</p>
                  <p className="text-xs lg:text-sm font-mono text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-gray-900 px-1.5 py-0.5 lg:px-2 lg:py-1 rounded break-all">
                    {hoveredNode.data.value === null 
                      ? 'null' 
                      : typeof hoveredNode.data.value === 'string' 
                      ? `"${hoveredNode.data.value}"` 
                      : String(hoveredNode.data.value)}
                  </p>
                </div>
              )}

              {hoveredNode.data.type === 'array' && (
                <div className="border-t border-gray-200 dark:border-gray-700 pt-1 lg:pt-2">
                  <p className="text-[10px] lg:text-xs text-gray-500 dark:text-gray-400 font-semibold">
                    Length: <span className="text-gray-900 dark:text-gray-100 font-mono text-xs lg:text-sm">{hoveredNode.data.value?.length || 0}</span>
                  </p>
                </div>
              )}

              {hoveredNode.data.type === 'object' && hoveredNode.data.value && (
                <div className="border-t border-gray-200 dark:border-gray-700 pt-1 lg:pt-2">
                  <p className="text-[10px] lg:text-xs text-gray-500 dark:text-gray-400 font-semibold">
                    Keys: <span className="text-gray-900 dark:text-gray-100 font-mono text-xs lg:text-sm">{Object.keys(hoveredNode.data.value).length}</span>
                  </p>
                </div>
              )}
            </div>
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}

export default TreeVisualizer;
