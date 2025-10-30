// Convert JSON data to React Flow nodes and edges
export function jsonToNodesAndEdges(data) {
  const nodes = [];
  const edges = [];
  let nodeId = 0;

  function getNodeType(value) {
    if (value === null) return 'primitive';
    if (Array.isArray(value)) return 'array';
    if (typeof value === 'object') return 'object';
    return 'primitive';
  }

  function getNodeColor(type, darkMode = false) {
    if (darkMode) {
      switch (type) {
        case 'object': return { bg: '#1e40af', border: '#3b82f6', text: '#ffffff' }; // Blue
        case 'array': return { bg: '#166534', border: '#22c55e', text: '#ffffff' }; // Green
        case 'primitive': return { bg: '#ea580c', border: '#fb923c', text: '#ffffff' }; // Orange
        default: return { bg: '#374151', border: '#6b7280', text: '#ffffff' };
      }
    } else {
      switch (type) {
        case 'object': return { bg: '#dbeafe', border: '#3b82f6', text: '#1e3a8a' }; // Blue
        case 'array': return { bg: '#dcfce7', border: '#22c55e', text: '#166534' }; // Green
        case 'primitive': return { bg: '#fed7aa', border: '#fb923c', text: '#9a3412' }; // Orange
        default: return { bg: '#f3f4f6', border: '#9ca3af', text: '#1f2937' };
      }
    }
  }

  function createNode(key, value, path, parentId = null, level = 0) {
    const id = `node-${nodeId++}`;
    const type = getNodeType(value);
    const colors = getNodeColor(type);

    let label = '';
    if (type === 'object') {
      label = key ? `{} ${key}` : 'root {}';
    } else if (type === 'array') {
      label = key ? `[] ${key}` : 'root []';
    } else {
      const valueStr = value === null ? 'null' : 
                      typeof value === 'string' ? `"${value}"` : 
                      String(value);
      label = `${key}: ${valueStr}`;
    }

    const node = {
      id,
      data: { 
        label,
        fullPath: path,
        value: value,
        type: type
      },
      position: { x: 0, y: 0 }, // Will be calculated by layout
      style: {
        background: colors.bg,
        borderColor: colors.border,
        color: colors.text,
      },
      type: 'default',
    };

    nodes.push(node);

    if (parentId) {
      edges.push({
        id: `edge-${parentId}-${id}`,
        source: parentId,
        target: id,
        type: 'smoothstep',
        animated: false,
      });
    }

    // Recursively process children
    if (type === 'object') {
      Object.keys(value).forEach((childKey) => {
        createNode(childKey, value[childKey], `${path}.${childKey}`, id, level + 1);
      });
    } else if (type === 'array') {
      value.forEach((item, index) => {
        createNode(`[${index}]`, item, `${path}[${index}]`, id, level + 1);
      });
    }

    return id;
  }

  // Start processing from root
  createNode('root', data, '$', null, 0);

  // Apply hierarchical layout
  applyTreeLayout(nodes, edges);

  return { nodes, edges };
}

// Apply tree layout algorithm
function applyTreeLayout(nodes, edges) {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const childrenMap = new Map();
  
  // Build children map
  edges.forEach(edge => {
    if (!childrenMap.has(edge.source)) {
      childrenMap.set(edge.source, []);
    }
    childrenMap.get(edge.source).push(edge.target);
  });

  // Find root node
  const rootNode = nodes[0];
  const levelWidth = 250;
  const levelHeight = 100;

  function layoutNode(nodeId, x, y, usedXPositions = new Map()) {
    const node = nodeMap.get(nodeId);
    if (!node) return 0;

    const children = childrenMap.get(nodeId) || [];
    
    if (children.length === 0) {
      node.position = { x, y };
      return 1;
    }

    let currentX = x;
    const childY = y + levelHeight;
    let totalWidth = 0;

    children.forEach((childId, index) => {
      const childWidth = layoutNode(childId, currentX, childY, usedXPositions);
      currentX += childWidth * levelWidth;
      totalWidth += childWidth;
    });

    // Center parent over children
    const firstChild = nodeMap.get(children[0]);
    const lastChild = nodeMap.get(children[children.length - 1]);
    const centerX = (firstChild.position.x + lastChild.position.x) / 2;
    
    node.position = { x: centerX, y };
    
    return totalWidth;
  }

  layoutNode(rootNode.id, 0, 0);
}

// Search for a node by JSON path
export function searchNodeByPath(nodes, searchPath) {
  if (!searchPath || searchPath.trim() === '') {
    return null;
  }

  // Normalize the search path
  let normalizedSearch = searchPath.trim();
  
  // Convert $.user.name to $.user.name
  // Convert user.name to $.user.name
  if (!normalizedSearch.startsWith('$')) {
    normalizedSearch = '$.' + normalizedSearch;
  }

  // Find matching node
  const matchingNode = nodes.find(node => {
    const nodePath = node.data.fullPath;
    
    // Exact match
    if (nodePath === normalizedSearch) {
      return true;
    }
    
    // Try to match with variations
    // Remove $ prefix for comparison
    const nodePathWithoutDollar = nodePath.replace(/^\$\.?/, '');
    const searchPathWithoutDollar = normalizedSearch.replace(/^\$\.?/, '');
    
    return nodePathWithoutDollar === searchPathWithoutDollar;
  });

  return matchingNode ? matchingNode.id : null;
}

// Update node colors based on dark mode
export function updateNodeColors(nodes, darkMode) {
  return nodes.map(node => {
    const type = node.data.type;
    const colors = getNodeColor(type, darkMode);
    
    return {
      ...node,
      style: {
        ...node.style,
        background: colors.bg,
        borderColor: colors.border,
        color: colors.text,
      }
    };
  });
}

function getNodeColor(type, darkMode = false) {
  if (darkMode) {
    switch (type) {
      case 'object': return { bg: '#1e40af', border: '#3b82f6', text: '#ffffff' };
      case 'array': return { bg: '#166534', border: '#22c55e', text: '#ffffff' };
      case 'primitive': return { bg: '#ea580c', border: '#fb923c', text: '#ffffff' };
      default: return { bg: '#374151', border: '#6b7280', text: '#ffffff' };
    }
  } else {
    switch (type) {
      case 'object': return { bg: '#dbeafe', border: '#3b82f6', text: '#1e3a8a' };
      case 'array': return { bg: '#dcfce7', border: '#22c55e', text: '#166534' };
      case 'primitive': return { bg: '#fed7aa', border: '#fb923c', text: '#9a3412' };
      default: return { bg: '#f3f4f6', border: '#9ca3af', text: '#1f2937' };
    }
  }
}
