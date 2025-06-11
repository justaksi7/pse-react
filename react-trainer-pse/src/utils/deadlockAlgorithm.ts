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
  // Minimum spacing between nodes for clear edge visibility
  const MIN_HORIZONTAL_SPACING = 300;
  const MIN_VERTICAL_SPACING = 175;
  const processCount = Math.floor(Math.random() * 3) + 3; // 3-5 processes
  const resourceCount = Math.floor(Math.random() * 3) + 3; // 3-5 resources
  
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  
  // Create process nodes
  for (let i = 0; i < processCount; i++) {
    nodes.push({
      id: `P${i + 1}`,
      type: 'process',
      position: {
        x: (i % 3) * MIN_HORIZONTAL_SPACING,
        y: 100 + Math.floor(i / 3) * MIN_VERTICAL_SPACING
      }
    });
  }
  
  // Create resource nodes
  for (let i = 0; i < resourceCount; i++) {
    nodes.push({
      id: `R${i + 1}`,
      type: 'resource',
      position: {
        x: 100 + (i % 3) * MIN_HORIZONTAL_SPACING,
        y: 350 + Math.floor(i / 3) * MIN_VERTICAL_SPACING
      }
    });
  }
  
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
  
  const cycles = findAllCycles(nodes, edges);
  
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
  const newHighlightedEdges: GraphEdge[] = [];
  if (taskEdges) {
    for (let i = 0; i < newHighlightedPath.length - 1; i++) {
      const fromNode = newHighlightedPath[i];
      const toNode = newHighlightedPath[i + 1];
      const edge = taskEdges.find(e => e.from === fromNode && e.to === toNode);
      if (edge) {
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
