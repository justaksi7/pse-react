export interface GraphNode {
  id: string;
  type: 'process' | 'resource';
  position: { x: number; y: number };
}

export interface GraphEdge {
  from: string;
  to: string;
  type: 'request' | 'allocation';
}

export interface DeadlockTask {
  nodes: GraphNode[];
  edges: GraphEdge[];
  cycles: string[][];
}

export interface DeadlockState {
  visitedNodes: string[];
  highlightedPath: string[];
  highlightedEdges: GraphEdge[];
  currentNode: string | null;
  cycles: string[][];
  foundCycles: string[][];
  isCompleted: boolean;
}

// Generate a random graph with at least one cycle
export function generateDeadlockTask(): DeadlockTask {
  // Grid configuration: 4 columns x 3 rows for better line visibility
  const GRID_SIZE = 180; // Distance between grid positions
  
  const processCount = Math.floor(Math.random() * 2) + 3; // 3-4 processes
  const resourceCount = Math.floor(Math.random() * 2) + 3; // 3-4 resources
  
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  
  // Define strategic positions in 4x3 grid, leaving some empty for better visibility
  const gridPositions = [
    { row: 0, col: 0 }, // Top-left
    { row: 0, col: 2 }, // Top-middle-right  
    { row: 0, col: 3 }, // Top-right
    { row: 1, col: 1 }, // Middle-left-center
    { row: 1, col: 3 }, // Middle-right
    { row: 2, col: 0 }, // Bottom-left
    { row: 2, col: 2 }, // Bottom-middle-right
    { row: 2, col: 3 }, // Bottom-right
  ];
  
  // Create alternating pattern of processes and resources
  const nodeTypes: Array<{id: string, type: 'process' | 'resource'}> = [];
  
  // Interleave processes and resources for better distribution
  const maxCount = Math.max(processCount, resourceCount);
  for (let i = 0; i < maxCount; i++) {
    if (i < processCount) {
      nodeTypes.push({id: `P${i + 1}`, type: 'process'});
    }
    if (i < resourceCount) {
      nodeTypes.push({id: `R${i + 1}`, type: 'resource'});
    }
  }
  
  // Arrange nodes using strategic positions
  nodeTypes.forEach((nodeInfo, index) => {
    if (index < gridPositions.length) {
      const pos = gridPositions[index];
      
      // Add slight randomness to avoid perfect alignment
      const offsetX = (Math.random() - 0.5) * 20;
      const offsetY = (Math.random() - 0.5) * 20;
      
      nodes.push({
        id: nodeInfo.id,
        type: nodeInfo.type,
        position: {
          x: pos.col * GRID_SIZE + 120 + offsetX,
          y: pos.row * GRID_SIZE + 100 + offsetY
        }
      });
    }
  });
  
  const processIds = Array.from({ length: processCount }, (_, i) => `P${i + 1}`);
  const resourceIds = Array.from({ length: resourceCount }, (_, i) => `R${i + 1}`);

  // Helper to shuffle array
  const shuffle = <T>(arr: T[]): T[] => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // Create a random cycle of alternating process and resource nodes
  const maxCycle = Math.min(processCount, resourceCount);
  const cycleSize = Math.max(2, Math.floor(Math.random() * (maxCycle - 1)) + 2);
  const cyclePs = shuffle(processIds).slice(0, cycleSize);
  const cycleRs = shuffle(resourceIds).slice(0, cycleSize);
  for (let i = 0; i < cycleSize; i++) {
    const p = cyclePs[i];
    const r = cycleRs[i];
    const nextP = cyclePs[(i + 1) % cycleSize];
    // Process requests resource
    edges.push({ from: p, to: r, type: 'request' });
    // Resource allocated to next process
    edges.push({ from: r, to: nextP, type: 'allocation' });
  }
  // Helper function to check if a node has any edges (incoming or outgoing)
  const hasAnyEdges = (nodeId: string, edgeList: GraphEdge[]) => {
    return edgeList.some(e => e.from === nodeId || e.to === nodeId);
  };

  // Helper function to get nodes without any edges
  const getIsolatedNodes = (allNodes: GraphNode[], edgeList: GraphEdge[]) => {
    return allNodes.filter(node => !hasAnyEdges(node.id, edgeList));
  };

  // Add some random additional edges
  const additionalEdges = Math.floor(Math.random() * 3) + 2;
  for (let i = 0; i < additionalEdges; i++) {
    const isRequest = Math.random() > 0.5;
    if (isRequest) {
      const p = processIds[Math.floor(Math.random() * processCount)];
      const r = resourceIds[Math.floor(Math.random() * resourceCount)];
      // Only add request if no existing request and process does not already hold the resource
      if (
        !edges.some(e => e.from === p && e.to === r && e.type === 'request') &&
        !edges.some(e => e.from === r && e.to === p && e.type === 'allocation')
      ) {
        edges.push({ from: p, to: r, type: 'request' });
      }
    } else {
      const r = resourceIds[Math.floor(Math.random() * resourceCount)];
      const p = processIds[Math.floor(Math.random() * processCount)];
      // Ensure single-instance: only one allocation per resource
      if (
        !edges.some(e => e.from === r && e.to === p && e.type === 'allocation') &&
        !edges.some(e => e.from === r && e.type === 'allocation')
      ) {
        edges.push({ from: r, to: p, type: 'allocation' });
      }
    }
  }

  // Ensure no isolated nodes exist by connecting them to the main graph
  let isolatedNodes = getIsolatedNodes(nodes, edges);
  while (isolatedNodes.length > 0) {
    const isolatedNode = isolatedNodes[0];
    const connectedNodes = nodes.filter(node => hasAnyEdges(node.id, edges));
    
    if (connectedNodes.length === 0) {
      // If no connected nodes exist yet, create a minimal connection
      if (isolatedNodes.length >= 2) {
        const node1 = isolatedNodes[0];
        const node2 = isolatedNodes[1];
        if (node1.type === 'process' && node2.type === 'resource') {
          edges.push({ from: node1.id, to: node2.id, type: 'request' });
        } else if (node1.type === 'resource' && node2.type === 'process') {
          edges.push({ from: node1.id, to: node2.id, type: 'allocation' });
        } else {
          // Same type nodes, find a different type to connect through
          const otherTypeNodes = nodes.filter(n => n.type !== node1.type);
          if (otherTypeNodes.length > 0) {
            const bridgeNode = otherTypeNodes[Math.floor(Math.random() * otherTypeNodes.length)];
            if (node1.type === 'process') {
              edges.push({ from: node1.id, to: bridgeNode.id, type: 'request' });
              edges.push({ from: bridgeNode.id, to: node2.id, type: 'allocation' });
            } else {
              edges.push({ from: bridgeNode.id, to: node1.id, type: 'request' });
              edges.push({ from: node1.id, to: node2.id, type: 'allocation' });
            }
          }
        }
      }
    } else {
      // Connect isolated node to existing graph
      const targetNode = connectedNodes[Math.floor(Math.random() * connectedNodes.length)];
      
      // Create appropriate edge based on node types
      if (isolatedNode.type === 'process' && targetNode.type === 'resource') {
        // Process requests resource (if not already allocated)
        if (!edges.some(e => e.from === targetNode.id && e.type === 'allocation')) {
          edges.push({ from: isolatedNode.id, to: targetNode.id, type: 'request' });
        } else {
          // Resource already allocated, find another resource or create allocation from this resource
          const availableResources = resourceIds.filter(r => 
            !edges.some(e => e.from === r && e.type === 'allocation')
          );
          if (availableResources.length > 0) {
            const availableResource = availableResources[Math.floor(Math.random() * availableResources.length)];
            edges.push({ from: isolatedNode.id, to: availableResource, type: 'request' });
          } else {
            // Create a dead end: resource allocates to isolated process
            edges.push({ from: targetNode.id, to: isolatedNode.id, type: 'allocation' });
          }
        }
      } else if (isolatedNode.type === 'resource' && targetNode.type === 'process') {
        // Resource can be allocated to process (single allocation rule)
        if (!edges.some(e => e.from === isolatedNode.id && e.type === 'allocation')) {
          edges.push({ from: isolatedNode.id, to: targetNode.id, type: 'allocation' });
        } else {
          // Find a process that can request this resource
          const requestingProcesses = processIds.filter(p => 
            !edges.some(e => e.from === p && e.to === isolatedNode.id && e.type === 'request')
          );
          if (requestingProcesses.length > 0) {
            const requestingProcess = requestingProcesses[Math.floor(Math.random() * requestingProcesses.length)];
            edges.push({ from: requestingProcess, to: isolatedNode.id, type: 'request' });
          }
        }
      } else if (isolatedNode.type === targetNode.type) {
        // Same type, need bridge connection
        const bridgeNodes = nodes.filter(n => n.type !== isolatedNode.type && hasAnyEdges(n.id, edges));
        if (bridgeNodes.length > 0) {
          const bridge = bridgeNodes[Math.floor(Math.random() * bridgeNodes.length)];
          if (isolatedNode.type === 'process') {
            edges.push({ from: isolatedNode.id, to: bridge.id, type: 'request' });
          } else {
            // Find a process to request from this isolated resource
            const availableProcesses = processIds.filter(p => hasAnyEdges(p, edges));
            if (availableProcesses.length > 0) {
              const process = availableProcesses[Math.floor(Math.random() * availableProcesses.length)];
              edges.push({ from: process, to: isolatedNode.id, type: 'request' });
            }
          }
        }
      }
    }
    
    // Update isolated nodes list
    isolatedNodes = getIsolatedNodes(nodes, edges);
  }

  // Add some additional dead-end paths to increase difficulty
  const deadEndCount = Math.floor(Math.random() * 2) + 1; // 1-2 dead ends
  for (let i = 0; i < deadEndCount; i++) {
    // Find nodes that could create dead ends (nodes with outgoing edges but fewer incoming edges)
    const candidateNodes = nodes.filter(node => {
      const outgoing = edges.filter(e => e.from === node.id).length;
      const incoming = edges.filter(e => e.to === node.id).length;
      return outgoing > 0 && incoming <= outgoing;
    });
    
    if (candidateNodes.length > 0) {
      const sourceNode = candidateNodes[Math.floor(Math.random() * candidateNodes.length)];
      
      // Find a target that would create a dead end
      let targetCandidates: string[] = [];
      if (sourceNode.type === 'process') {
        targetCandidates = resourceIds.filter(r => 
          !edges.some(e => e.from === sourceNode.id && e.to === r && e.type === 'request') &&
          !edges.some(e => e.from === r && e.type === 'allocation') // Resource not allocated
        );
      } else {
        targetCandidates = processIds.filter(p => 
          !edges.some(e => e.from === sourceNode.id && e.to === p && e.type === 'allocation') &&
          !edges.some(e => e.from === sourceNode.id && e.type === 'allocation') // Resource not yet allocated
        );
      }
      
      if (targetCandidates.length > 0) {
        const target = targetCandidates[Math.floor(Math.random() * targetCandidates.length)];
        const edgeType = sourceNode.type === 'process' ? 'request' : 'allocation';
        edges.push({ from: sourceNode.id, to: target, type: edgeType });
      }
    }
  }

  // Verify that at least one cycle still exists after modifications
  let cycles = findAllCycles(nodes, edges);
  
  // If no cycles exist, ensure we create one by enhancing the existing structure
  if (cycles.length === 0) {
    // Find processes and resources that can form a simple cycle
    const availableProcesses = processIds.filter(p => 
      edges.some(e => e.from === p && e.type === 'request')
    );
    const availableResources = resourceIds.filter(r => 
      edges.some(e => e.to === r && e.type === 'request')
    );
    
    if (availableProcesses.length >= 2 && availableResources.length >= 2) {
      const p1 = availableProcesses[0];
      const p2 = availableProcesses[1];
      const r1 = availableResources[0];
      const r2 = availableResources[1];
      
      // Create a simple 4-node cycle: P1 -> R1 -> P2 -> R2 -> P1
      // Remove conflicting edges first
      const conflictingEdges = edges.filter(e => 
        (e.from === r1 && e.type === 'allocation') ||
        (e.from === r2 && e.type === 'allocation') ||
        (e.from === p2 && e.to === r2 && e.type === 'request') ||
        (e.from === p1 && e.to === r1 && e.type === 'request')
      );
      
      // Remove conflicting edges
      conflictingEdges.forEach(conflictEdge => {
        const index = edges.findIndex(e => 
          e.from === conflictEdge.from && e.to === conflictEdge.to && e.type === conflictEdge.type
        );
        if (index !== -1) edges.splice(index, 1);
      });
      
      // Add cycle edges
      edges.push({ from: p1, to: r1, type: 'request' });
      edges.push({ from: r1, to: p2, type: 'allocation' });
      edges.push({ from: p2, to: r2, type: 'request' });
      edges.push({ from: r2, to: p1, type: 'allocation' });
    }
    
    // Recalculate cycles
    cycles = findAllCycles(nodes, edges);
  }
  
  return {
    nodes,
    edges,
    cycles
  };
}

// Find all cycles in the graph using DFS
export function findAllCycles(nodes: GraphNode[], edges: GraphEdge[]): string[][] {
  const cycles: string[][] = [];
  const visited = new Set<string>();
  const recStack = new Set<string>();
  
  function dfs(nodeId: string, path: string[]): void {
    visited.add(nodeId);
    recStack.add(nodeId);
    
    const outgoingEdges = edges.filter(e => e.from === nodeId);
    
    for (const edge of outgoingEdges) {
      const nextNode = edge.to;
      
      if (recStack.has(nextNode)) {
        // Found a cycle
        const cycleStart = path.indexOf(nextNode);
        if (cycleStart !== -1) {
          const cycle = path.slice(cycleStart).concat([nextNode]); // cycle is [N1, N2, ..., Nk, N1]
          // A cycle must involve more than two distinct nodes.
          // cycle.slice(0, -1) gives the distinct nodes in the cycle path, e.g., [N1, N2, ..., Nk]
          const distinctNodesInCycle = cycle.slice(0, -1);
          if (new Set(distinctNodesInCycle).size > 2) {
            cycles.push(cycle);
          }
        }
      } else if (!visited.has(nextNode)) {
        dfs(nextNode, [...path, nextNode]);
      }
    }
    
    recStack.delete(nodeId);
  }
  
  for (const node of nodes) {
    if (!visited.has(node.id)) {
      dfs(node.id, [node.id]);
    }
  }
  
  // Remove duplicate cycles using the robust normalizeCycle function
  const uniqueCycles: string[][] = [];
  const seenNormalizedCycleKeys = new Set<string>();
  for (const cycle of cycles) {
    // cycle is [N1, N2, ..., Nk, N1]
    // For normalization, we use the sequence of distinct nodes: [N1, N2, ..., Nk]
    const distinctNodes = cycle.slice(0, -1);
    if (distinctNodes.length === 0) continue; // Should be filtered by size check already

    const normalizedKey = normalizeCycle(distinctNodes); // Use the exported normalizeCycle
    if (!seenNormalizedCycleKeys.has(normalizedKey)) {
      seenNormalizedCycleKeys.add(normalizedKey);
      uniqueCycles.push(cycle); // Store the original cycle form [N1,...,Nk,N1]
    }
  }
  
  return uniqueCycles;
}

// Validate if a clicked node is reachable from current position
export function isValidNextNode(
  currentNode: string | null,
  targetNode: string,
  edges: GraphEdge[]
): boolean {
  if (!currentNode) return true; // First click is always valid
  
  return edges.some(edge => edge.from === currentNode && edge.to === targetNode);
}

// Check if clicking a node would create/detect a cycle
export const checkForCycle = (nodeId: string, visitedPath: string[]): { hasCycle: boolean; cycle: string[] } => {
  const index = visitedPath.indexOf(nodeId);
  if (index !== -1) {
    // Cycle detected. The cycle consists of nodes from the first occurrence of nodeId in the path up to the end of the path,
    // plus the nodeId again to close the cycle representation.
    const cyclePathSegment = visitedPath.slice(index); // e.g., [N_start_of_cycle, N2, ..., N_end_of_current_trace]
    return { hasCycle: true, cycle: [...cyclePathSegment, nodeId] }; // Returns [N_start, ..., N_end, N_start_again]
  }
  return { hasCycle: false, cycle: [] };
};

// Get possible next nodes from current position
export function getPossibleNextNodes(
  currentNode: string | null,
  edges: GraphEdge[]
): string[] {
  if (!currentNode) return [];
  
  return edges
    .filter(edge => edge.from === currentNode)
    .map(edge => edge.to);
}

// Calculate score based on time and clicks
export function calculateDeadlockScore(
  timeInSeconds: number,
  totalClicks: number,
  foundCycles: number,
  totalCycles: number
): number {
  const baseScore = 1000;
  const timePenalty = Math.max(0, timeInSeconds - 30) * 2;
  const clickPenalty = Math.max(0, totalClicks - totalCycles * 3) * 5;
  const completionBonus = foundCycles === totalCycles ? 200 : 0;
  const efficiencyBonus = foundCycles > 0 ? (foundCycles / totalCycles) * 100 : 0;
  
  return Math.max(0, Math.floor(baseScore - timePenalty - clickPenalty + completionBonus + efficiencyBonus));
}

// Reset state for backtracking
export function backtrackToNode(
  targetNode: string,
  state: DeadlockState,
  taskEdges: GraphEdge[]
): DeadlockState {
  const targetIndex = state.visitedNodes.indexOf(targetNode);
  
  if (targetIndex === -1) return state;
  
  const newVisitedNodes = state.visitedNodes.slice(0, targetIndex + 1);
  const newHighlightedPath = [...newVisitedNodes];
  
  // Preserve existing highlighted edges and only add new ones for the current path
  const newHighlightedEdges: GraphEdge[] = [...state.highlightedEdges];
  
  // Add edges for the current path that aren't already highlighted
  if (taskEdges) {
    for (let i = 0; i < newHighlightedPath.length - 1; i++) {
      const fromNode = newHighlightedPath[i];
      const toNode = newHighlightedPath[i + 1];
      const edge = taskEdges.find(e => e.from === fromNode && e.to === toNode);
      if (edge && !newHighlightedEdges.some(e => e.from === edge.from && e.to === edge.to)) {
        newHighlightedEdges.push(edge);
      }
    }
  }
  
  return {
    ...state,
    visitedNodes: newVisitedNodes,
    highlightedPath: newHighlightedPath,
    highlightedEdges: newHighlightedEdges,
    currentNode: targetNode
  };
}

// Helper function to normalize a cycle (find its lexicographically smallest rotation string)
function normalizeCycle(cycle: string[]): string {
  if (!cycle || cycle.length === 0) return "";
  
  let smallestRotationStr = cycle.join(','); // Initial smallest is the original cycle
  const currentRotation = [...cycle];

  // Iterate through all possible rotations
  for (let i = 0; i < cycle.length - 1; i++) {
    // Rotate: move first element to end
    const firstElement = currentRotation.shift();
    if (firstElement) {
      currentRotation.push(firstElement);
    }
    const currentRotationStr = currentRotation.join(',');
    if (currentRotationStr < smallestRotationStr) {
      smallestRotationStr = currentRotationStr;
    }
  }
  return smallestRotationStr;
}

// Export normalizeCycle for cycle deduplication in the UI component
export { normalizeCycle };

export function areAllCyclesFound(foundCycles: string[][], taskCycles: string[][]): boolean {
  if (!taskCycles || taskCycles.length === 0) {
    return true; // No cycles to find, so all are "found".
  }
  // If taskCycles exist but foundCycles is null, undefined, or empty, not all are found.
  if (!foundCycles || foundCycles.length === 0) {
    return false; 
  }

  // Normalize based on the distinct nodes in the cycle path (e.g., [N1, N2, ..., Nk])
  // Both foundCycles and taskCycles store cycles as [N1, N2, ..., Nk, N1]
  const normalizedTaskCycleStrings = new Set(
    taskCycles.map(cycle => normalizeCycle(cycle.slice(0, -1))) // Use distinct nodes for normalization
  );
  const normalizedFoundCycleStrings = new Set(
    foundCycles.map(cycle => normalizeCycle(cycle.slice(0, -1))) // Use distinct nodes for normalization
  );

  // Check if every normalized task cycle string is present in the set of normalized found cycle strings.
  for (const taskCycleStr of normalizedTaskCycleStrings) {
    if (!normalizedFoundCycleStrings.has(taskCycleStr)) {
      return false; // A required cycle is missing from the found cycles.
    }
  }

  // Ensure the number of unique found cycles is at least the number of unique task cycles.
  return normalizedFoundCycleStrings.size >= normalizedTaskCycleStrings.size;
}
