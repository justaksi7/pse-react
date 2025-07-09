import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Modal from "../components/Modal";
import { Leaderboard } from "../components/Leaderboard";
import { SuccessModal } from "../components/SuccessModal";
import {
  generateDeadlockTask,
  DeadlockTask,
  DeadlockState,
  isValidNextNode,
  checkForCycle,
  getPossibleNextNodes,
  calculateDeadlockScore,
  backtrackToNode,
  normalizeCycle,
  areAllCyclesFound
} from "../trainer-business-logic/deadlockAlgorithm";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { useLeaderboard } from "../hooks/useLeaderboard";

import "../assets/styles/DeadlockTrainer.css";
import "../assets/styles/Modal.css";

import { MainLayout } from "../layouts/MainLayout";

export default function DeadlockTrainer() {
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [task, setTask] = useState<DeadlockTask | null>(null);
  const [state, setState] = useState<DeadlockState>({
    visitedNodes: [],
    highlightedPath: [],
    highlightedEdges: [],
    currentNode: null,
    cycles: [],
    foundCycles: [],
    isCompleted: false
  });
  
  const [feedback, setFeedback] = useState({ message: "", isCorrect: false });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [timeNeeded, setTimeNeeded] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [totalClicks, setTotalClicks] = useState<number>(0);
  const [score, setScore] = useState<number | null>(null);

  const [showCycleAnimation, setShowCycleAnimation] = useState<string[]>([]);
  const { leaderboardData, handleSaveScore, reload: leaderboardReload } = useLeaderboard("deadlock");

  useEffect(() => {
    const interval = setInterval(() => {
      if (startTime) {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Override browser back button to go to homepage
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      event.preventDefault();
      navigate("/", { replace: true });
    };

    // Add a history entry to capture back button
    window.history.pushState(null, "", window.location.pathname);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [navigate]);

  // Initialize task
  useEffect(() => {
    if (token) {
      try {
        const json = atob(token);
        const taskData = JSON.parse(json);
        setTask(taskData);
        setState(prevState => ({
          ...prevState,
          cycles: taskData.cycles
        }));
      } catch (error) {
        console.error("Error loading token:", error);
        setShowWarningModal(true);
      }
    } else {
      generateNewTask();
    }
    setStartTime(Date.now());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const generateNewTask = useCallback(() => {
    setShowSuccessModal(false);
    setTotalClicks(0);
    setScore(null);
    setShowCycleAnimation([]);
    
    const newTask = generateDeadlockTask();
    const newToken = btoa(JSON.stringify(newTask));
    navigate(`/deadlock/${newToken}`);
    
    setTask(newTask);
    setState({
      visitedNodes: [],
      highlightedPath: [],
      highlightedEdges: [],
      currentNode: null,
      cycles: newTask.cycles,
      foundCycles: [],
      isCompleted: false
    });
    
    setFeedback({ message: "Click on any node to start the cycle detection algorithm.", isCorrect: true });
    setStartTime(Date.now());
    setElapsedTime(0);
  }, [navigate]);

  // Calculate unique cycles count for display
  const getUniqueCyclesCount = useCallback((cycles: string[][]) => {
    if (!cycles || cycles.length === 0) return 0;
    const normalizedCycles = new Set(
      cycles.map(cycle => normalizeCycle(cycle.slice(0, -1)))
    );
    return normalizedCycles.size;
  }, []);

  // Calculate normalized unique cycle counts
  const totalCycles = useMemo(() => getUniqueCyclesCount(task?.cycles ?? []), [task?.cycles, getUniqueCyclesCount]);
  const foundCyclesCount = useMemo(() => getUniqueCyclesCount(state.foundCycles), [state.foundCycles, getUniqueCyclesCount]);

  // Check for task completion when cycles are found
  useEffect(() => {
    if (task && !state.isCompleted && foundCyclesCount > 0) {
      if (foundCyclesCount === totalCycles) {
        setState(prevState => ({ ...prevState, isCompleted: true }));
        const finalScore = calculateDeadlockScore(
          elapsedTime,
          totalClicks,
          foundCyclesCount,
          totalCycles
        );
        setScore(finalScore);
        setSuccessMessage(`All ${totalCycles} cycle(s) found!`);
        setTimeNeeded(formatTime(elapsedTime));
        setShowSuccessModal(true);
      }
    }
  }, [foundCyclesCount, totalCycles, task, state.isCompleted, elapsedTime, totalClicks]);

  const handleNodeClick = (nodeId: string) => {
    if (!task || state.isCompleted) return; // No action if task not loaded or already completed

    setTotalClicks(prev => prev + 1);

    // Scenario 1: Clicking the current node itself (no change in path)
    if (state.currentNode === nodeId) {
      if (state.visitedNodes.length === 1) {
        // Deselect the only visited node and reset path
        setState(prev => ({
          ...prev,
          visitedNodes: [],
          highlightedPath: [],
          highlightedEdges: [],
          currentNode: null
        }));
        setFeedback({ message: `Selection of ${nodeId} cleared. Start a new path.`, isCorrect: true });
        return;
      }
      setFeedback({ message: `You are already at ${nodeId}. Select a connected node to extend the path.`, isCorrect: false });
      setTimeout(() => setFeedback({ message: "", isCorrect: true }), 2500);
      return;
    }

    // Validate move: must follow an existing edge or be a one-step backtrack
    const hasEdge = state.currentNode !== null && task.edges.some(e => e.from === state.currentNode && e.to === nodeId);
    const isPredecessor = state.visitedNodes.length >= 2 && state.visitedNodes[state.visitedNodes.length - 2] === nodeId;
    if (state.currentNode !== null && nodeId !== state.currentNode && !hasEdge && !isPredecessor) {
      setFeedback({ message: `Invalid move! No edge from ${state.currentNode} to ${nodeId}.`, isCorrect: false });
      setTimeout(() => setFeedback({ message: "", isCorrect: true }), 2500);
      return;
    }

    // Scenario 2: Clicking a node already in the current path (state.visitedNodes)
    // Assuming state.visitedNodes and state.highlightedPath are kept in sync for the current path.
    if (state.visitedNodes.includes(nodeId)) {
      const cycleCheck = checkForCycle(nodeId, state.visitedNodes); // Pass the current path

      if (cycleCheck.hasCycle) {
        const distinctNodesInCyclePath = cycleCheck.cycle.slice(0, -1); // Nodes like [N1, N2, ..., Nk]
        const distinctNodesSet = new Set(distinctNodesInCyclePath);

        if (distinctNodesSet.size > 2) { // A cycle must involve more than two distinct nodes
          const normalizedCurrentCycleKey = normalizeCycle(distinctNodesInCyclePath); // Normalize using distinct nodes

          const isAlreadyFound = state.foundCycles.some(
            foundCyclePath => normalizeCycle(foundCyclePath.slice(0, -1)) === normalizedCurrentCycleKey
          );

          if (isAlreadyFound) {
            setFeedback({ message: "This cycle has already been identified. You can backtrack or start a new path.", isCorrect: false });
            setTimeout(() => setFeedback({ message: "", isCorrect: true }), 3000);
            return;
          } else {
            // New, valid cycle found!
            const newFoundCyclesList = [...state.foundCycles, cycleCheck.cycle]; // Store the full cycle path [N1,...,Nk,N1]

            setState(prevState => ({
              ...prevState,
              foundCycles: newFoundCyclesList,
              visitedNodes: [], // Reset path for finding the next cycle
              highlightedPath: [],
              highlightedEdges: [],
              currentNode: null, // Force user to start a new path from any node
            }));

            setFeedback({ message: `Correct! Cycle found: ${distinctNodesInCyclePath.join(' → ')} → ${nodeId}`, isCorrect: true });
            setShowCycleAnimation(cycleCheck.cycle); // Animate this cycle
            setTimeout(() => setShowCycleAnimation([]), 2000); // Clear animation

            if (areAllCyclesFound(newFoundCyclesList, task.cycles)) {
              setState(prevState => ({ ...prevState, isCompleted: true }));
              const finalScore = calculateDeadlockScore(elapsedTime, totalClicks, newFoundCyclesList.length, task.cycles.length);
              setScore(finalScore);
              setSuccessMessage(`All ${task.cycles.length} cycle(s) found!`);
              setTimeNeeded(formatTime(elapsedTime));
              setShowSuccessModal(true);
            }
            return; // Cycle processed
          }
        }
      }

      // If not a new valid cycle (no cycle structure, or <=2 distinct nodes, or already found but handled above):
      // Check for backtracking: only to the immediate predecessor.
      const predecessorIndex = state.visitedNodes.length - 2;
      if (predecessorIndex >= 0 && state.visitedNodes[predecessorIndex] === nodeId) {
        const newState = backtrackToNode(nodeId, state, task.edges);
        setState(newState);
        setFeedback({ message: `Backtracked to ${nodeId}.`, isCorrect: true });
        return;
      }

      // Clicked a node in the current path that is not a new valid cycle and not the immediate predecessor.
      setFeedback({
        message: `Invalid click on ${nodeId}. It's in the current path but doesn't form a new, valid cycle, nor is it the direct predecessor for backtracking.`,
        isCorrect: false
      });
      setTimeout(() => setFeedback({ message: "", isCorrect: true }), 3500);
      return;
    }

    // Scenario 3: Clicking a new node (not in the current state.visitedNodes path)
    const isFirstClickInPath = state.currentNode === null;
    if (isFirstClickInPath) {
      // Start a new path
      setState(prevState => ({
        ...prevState,
        visitedNodes: [nodeId],
        highlightedPath: [nodeId],
        highlightedEdges: [],
        currentNode: nodeId,
      }));
      setFeedback({ message: `Path started at ${nodeId}. Select the next node in the path.`, isCorrect: true });
      return;
    }

    // Not the first click, and nodeId is new to the path. Check if there's an edge from currentNode.
    if (state.currentNode && isValidNextNode(state.currentNode, nodeId, task.edges)) {
      const newEdge = task.edges.find(e => e.from === state.currentNode && e.to === nodeId);
      setState(prevState => ({
        ...prevState,
        visitedNodes: [...prevState.visitedNodes, nodeId],
        highlightedPath: [...prevState.highlightedPath, nodeId],
        highlightedEdges: newEdge ? [...prevState.highlightedEdges, newEdge] : prevState.highlightedEdges,
        currentNode: nodeId
      }));

      const possibleNext = getPossibleNextNodes(nodeId, task.edges);
      if (possibleNext.length === 0) {
        setFeedback({ message: `Moved to ${nodeId}. No further outgoing edges from here. You may need to backtrack or this might complete a cycle.`, isCorrect: true });
      } else {
        setFeedback({ message: `Moved to ${nodeId}. Continue by selecting a connected node.`, isCorrect: true });
      }
      return;
    } else {
      // No edge from current node to the clicked new node (or currentNode is unexpectedly null)
      setFeedback({ message: `Invalid move! No edge from ${state.currentNode || 'start'} to ${nodeId}.`, isCorrect: false });
      setTimeout(() => setFeedback({ message: "", isCorrect: true }), 2500);
      return;
    }
  };

  const resetTask = () => {
    if (task) {
      setState({
        visitedNodes: [],
        highlightedPath: [],
        highlightedEdges: [],
        currentNode: null,
        cycles: task.cycles,
        foundCycles: [],
        isCompleted: false
      });
      setFeedback({ message: "Task reset. Click on any node to start.", isCorrect: true });
      setTotalClicks(0);
      setStartTime(Date.now());
      setElapsedTime(0);
      setShowCycleAnimation([]);
    }
  };

  const renderGraph = () => {
    if (!task) return null;

    const nodeRadius = 25;
    const nodeSize = 50;

    // Calculate dynamic viewBox based on node positions
    const allX = task.nodes.map(n => n.position.x);
    const allY = task.nodes.map(n => n.position.y);
    const minX = Math.min(...allX) - nodeRadius - 20;
    const maxX = Math.max(...allX) + nodeRadius + 20;
    const minY = Math.min(...allY) - nodeRadius - 20;
    const maxY = Math.max(...allY) + nodeRadius + 20;
    const width = maxX - minX;
    const height = maxY - minY;

    return (
      <svg 
        className="graph-svg" 
        viewBox={`${minX} ${minY} ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Render edge lines first (behind nodes) */}
        {task.edges.map((edge, index) => {
          const fromNode = task.nodes.find(n => n.id === edge.from);
          const toNode = task.nodes.find(n => n.id === edge.to);
          if (!fromNode || !toNode) return null;
          const isHighlighted = state.highlightedEdges.some(e => e.from === edge.from && e.to === edge.to);
          const isCycle = showCycleAnimation.includes(edge.from) && showCycleAnimation.includes(edge.to);
          const edgeClass = `graph-edge ${edge.type} ${isHighlighted ? 'highlighted' : ''} ${isCycle ? 'cycle' : ''}`;
          
          const dx = toNode.position.x - fromNode.position.x;
          const dy = toNode.position.y - fromNode.position.y;
          const length = Math.sqrt(dx * dx + dy * dy);
          const unitX = dx / length;
          const unitY = dy / length;
          const startX = fromNode.position.x + unitX * nodeRadius;
          const startY = fromNode.position.y + unitY * nodeRadius;
          const endX = toNode.position.x - unitX * nodeRadius;
          const endY = toNode.position.y - unitY * nodeRadius;
          
          // Check if there's a reverse edge (bidirectional connection)
          const hasReverseEdge = task.edges.some(e => e.from === edge.to && e.to === edge.from);
          
          // Check for any overlapping edges (same nodes but different directions or through intermediate nodes)
          const overlappingEdges = task.edges.filter(e => 
            (e.from === edge.from && e.to === edge.to) ||
            (e.from === edge.to && e.to === edge.from)
          );
          
          // Check if any nodes are positioned along or near the edge path (intermediate nodes)
          const hasIntermediateNode = task.nodes.some(node => {
            if (node.id === edge.from || node.id === edge.to) return false;
            
            // Calculate distance from node to line segment (from -> to)
            const A = node.position.x - fromNode.position.x;
            const B = node.position.y - fromNode.position.y;
            const C = dx;
            const D = dy;
            
            const dot = A * C + B * D;
            const lenSq = C * C + D * D;
            
            if (lenSq === 0) return false; // fromNode and toNode are the same
            
            const param = dot / lenSq;
            
            let xx, yy;
            if (param < 0) {
              xx = fromNode.position.x;
              yy = fromNode.position.y;
            } else if (param > 1) {
              xx = toNode.position.x;
              yy = toNode.position.y;
            } else {
              xx = fromNode.position.x + param * C;
              yy = fromNode.position.y + param * D;
            }
            
            const distanceToLine = Math.sqrt((node.position.x - xx) ** 2 + (node.position.y - yy) ** 2);
            const nodeBuffer = nodeRadius + 15; // Extra buffer around nodes
            
            // Check if the node is close to the line and the projection point is between the endpoints
            return distanceToLine < nodeBuffer && param > 0.1 && param < 0.9;
          });
          
          const hasOverlap = overlappingEdges.length > 1 || hasReverseEdge;
          const needsCurve = hasOverlap || hasIntermediateNode;
          
          let pathD;
          if (needsCurve) {
            // For connections that need curves, use curves to avoid overlap/intermediate nodes
            const midX = (startX + endX) / 2;
            const midY = (startY + endY) / 2;
            const perpX = -unitY;
            const perpY = unitX;
            
            // Adaptive offset based on edge length and whether it's for intermediate nodes or overlap
            let baseOffset;
            if (hasIntermediateNode && !hasOverlap) {
              // Larger curve for intermediate nodes to clear them properly
              baseOffset = Math.max(40, Math.min(80, length * 0.25));
            } else {
              // Standard curve for overlapping edges
              baseOffset = Math.max(30, Math.min(60, length * 0.2));
            }
            
            // Determine curve direction based on edge type and index to ensure different curves
            let offsetDir = 1;
            const edgeIndex = overlappingEdges.findIndex(e => e.from === edge.from && e.to === edge.to);
            
            if (hasReverseEdge) {
              // For bidirectional edges, curve them in opposite directions
              offsetDir = edge.type === 'allocation' ? -1 : 1;
            } else if (hasIntermediateNode && !hasOverlap) {
              // For intermediate node avoidance, choose direction that avoids most nodes
              // Test both directions and choose the one with fewer nearby nodes
              const testPointUp = { x: midX + perpX * baseOffset, y: midY + perpY * baseOffset };
              const testPointDown = { x: midX - perpX * baseOffset, y: midY - perpY * baseOffset };
              
              const nodesNearUp = task.nodes.filter(n => {
                const dist = Math.sqrt((n.position.x - testPointUp.x) ** 2 + (n.position.y - testPointUp.y) ** 2);
                return dist < nodeRadius * 2;
              }).length;
              
              const nodesNearDown = task.nodes.filter(n => {
                const dist = Math.sqrt((n.position.x - testPointDown.x) ** 2 + (n.position.y - testPointDown.y) ** 2);
                return dist < nodeRadius * 2;
              }).length;
              
              offsetDir = nodesNearDown < nodesNearUp ? -1 : 1;
            } else {
              // For multiple edges in same direction, alternate curve directions
              offsetDir = edgeIndex % 2 === 0 ? 1 : -1;
            }
            
            // Additional offset based on relative positions to reduce visual clutter
            if (Math.abs(dx) > Math.abs(dy)) {
              // Horizontal-ish edge - curve vertically
              offsetDir *= (toNode.position.y > fromNode.position.y ? 1 : -1);
            } else {
              // Vertical-ish edge - curve horizontally  
              offsetDir *= (toNode.position.x > fromNode.position.x ? 1 : -1);
            }
            
            const offsetX = perpX * baseOffset * offsetDir;
            const offsetY = perpY * baseOffset * offsetDir;
            
            // Use quadratic Bézier curve for smooth curvature
            pathD = `M ${startX} ${startY} Q ${midX + offsetX} ${midY + offsetY} ${endX} ${endY}`;
          } else {
            // For single connections with no overlap and no intermediate nodes, use straight lines
            pathD = `M ${startX} ${startY} L ${endX} ${endY}`;
          }
          
          return (
            <path key={`edge-line-${index}`} d={pathD} className={edgeClass} fill="none" />
          );
        })}
        
        {/* Render nodes */}
        {task.nodes.map((node) => {
          const isVisited = state.visitedNodes.includes(node.id);
          const isCurrent = state.currentNode === node.id;
          const isCycle = showCycleAnimation.includes(node.id);
          
          const nodeClass = `graph-node ${node.type} ${isVisited ? 'visited' : ''} ${isCurrent ? 'current' : ''} ${isCycle ? 'cycle' : ''}`;
          
          return (
            <g key={node.id} onClick={() => handleNodeClick(node.id)}>
              {node.type === 'process' ? (
                <circle
                  cx={node.position.x}
                  cy={node.position.y}
                  r={nodeRadius}
                  className={nodeClass}
                />
              ) : (
                <rect
                  x={node.position.x - nodeRadius}
                  y={node.position.y - nodeRadius}
                  width={nodeSize}
                  height={nodeSize}
                  className={nodeClass}
                />
              )}
              <text
                x={node.position.x}
                y={node.position.y}
                className={`node-label ${isVisited ? 'visited' : ''} ${isCurrent ? 'current' : ''}`}
              >
                {node.id}
              </text>
            </g>
          );
        })}

        {/* Render arrow heads last (in foreground) */}
        {task.edges.map((edge, index) => {
          const fromNode = task.nodes.find(n => n.id === edge.from);
          const toNode = task.nodes.find(n => n.id === edge.to);
          if (!fromNode || !toNode) return null;
          const isHighlighted = state.highlightedEdges.some(e => e.from === edge.from && e.to === edge.to);
          const isCycle = showCycleAnimation.includes(edge.from) && showCycleAnimation.includes(edge.to);
          
          const dx = toNode.position.x - fromNode.position.x;
          const dy = toNode.position.y - fromNode.position.y;
          const length = Math.sqrt(dx * dx + dy * dy);
          const unitX = dx / length;
          const unitY = dy / length;
          
          // Check for overlapping edges and intermediate nodes to determine if this edge is curved
          const hasReverseEdge = task.edges.some(e => e.from === edge.to && e.to === edge.from);
          const overlappingEdges = task.edges.filter(e => 
            (e.from === edge.from && e.to === edge.to) ||
            (e.from === edge.to && e.to === edge.from)
          );
          
          // Check if any nodes are positioned along or near the edge path (intermediate nodes)
          const hasIntermediateNode = task.nodes.some(node => {
            if (node.id === edge.from || node.id === edge.to) return false;
            
            // Calculate distance from node to line segment (from -> to)
            const A = node.position.x - fromNode.position.x;
            const B = node.position.y - fromNode.position.y;
            const C = dx;
            const D = dy;
            
            const dot = A * C + B * D;
            const lenSq = C * C + D * D;
            
            if (lenSq === 0) return false; // fromNode and toNode are the same
            
            const param = dot / lenSq;
            
            let xx, yy;
            if (param < 0) {
              xx = fromNode.position.x;
              yy = fromNode.position.y;
            } else if (param > 1) {
              xx = toNode.position.x;
              yy = toNode.position.y;
            } else {
              xx = fromNode.position.x + param * C;
              yy = fromNode.position.y + param * D;
            }
            
            const distanceToLine = Math.sqrt((node.position.x - xx) ** 2 + (node.position.y - yy) ** 2);
            const nodeBuffer = nodeRadius + 15; // Extra buffer around nodes
            
            // Check if the node is close to the line and the projection point is between the endpoints
            return distanceToLine < nodeBuffer && param > 0.1 && param < 0.9;
          });
          
          const hasOverlap = overlappingEdges.length > 1 || hasReverseEdge;
          const needsCurve = hasOverlap || hasIntermediateNode;
          
          let endX, endY, arrowUnitX, arrowUnitY;
          
          if (needsCurve) {
            // Calculate exact curve parameters to match the edge rendering
            const startX = fromNode.position.x + unitX * nodeRadius;
            const startY = fromNode.position.y + unitY * nodeRadius;
            
            const midX = (startX + (toNode.position.x - unitX * nodeRadius)) / 2;
            const midY = (startY + (toNode.position.y - unitY * nodeRadius)) / 2;
            const perpX = -unitY;
            const perpY = unitX;
            
            // Use the same offset calculation as in the edge rendering
            let baseOffset;
            if (hasIntermediateNode && !hasOverlap) {
              baseOffset = Math.max(40, Math.min(80, length * 0.25));
            } else {
              baseOffset = Math.max(30, Math.min(60, length * 0.2));
            }
            
            let offsetDir = 1;
            const edgeIndex = overlappingEdges.findIndex(e => e.from === edge.from && e.to === edge.to);
            
            if (hasReverseEdge) {
              offsetDir = edge.type === 'allocation' ? -1 : 1;
            } else if (hasIntermediateNode && !hasOverlap) {
              const testPointUp = { x: midX + perpX * baseOffset, y: midY + perpY * baseOffset };
              const testPointDown = { x: midX - perpX * baseOffset, y: midY - perpY * baseOffset };
              
              const nodesNearUp = task.nodes.filter(n => {
                const dist = Math.sqrt((n.position.x - testPointUp.x) ** 2 + (n.position.y - testPointUp.y) ** 2);
                return dist < nodeRadius * 2;
              }).length;
              
              const nodesNearDown = task.nodes.filter(n => {
                const dist = Math.sqrt((n.position.x - testPointDown.x) ** 2 + (n.position.y - testPointDown.y) ** 2);
                return dist < nodeRadius * 2;
              }).length;
              
              offsetDir = nodesNearDown < nodesNearUp ? -1 : 1;
            } else {
              offsetDir = edgeIndex % 2 === 0 ? 1 : -1;
            }
            
            if (Math.abs(dx) > Math.abs(dy)) {
              offsetDir *= (toNode.position.y > fromNode.position.y ? 1 : -1);
            } else {
              offsetDir *= (toNode.position.x > fromNode.position.x ? 1 : -1);
            }
            
            const offsetX = perpX * baseOffset * offsetDir;
            const offsetY = perpY * baseOffset * offsetDir;
            const controlX = midX + offsetX;
            const controlY = midY + offsetY;
            
            // Define the exact same Bézier curve as in edge rendering
            const curveStartX = startX;
            const curveStartY = startY;
            const curveEndX = toNode.position.x - unitX * nodeRadius;
            const curveEndY = toNode.position.y - unitY * nodeRadius;
            
            // Function to calculate point on quadratic Bézier curve at parameter t
            const bezierPoint = (t: number) => {
              const x = Math.pow(1-t, 2) * curveStartX + 2*(1-t)*t * controlX + Math.pow(t, 2) * curveEndX;
              const y = Math.pow(1-t, 2) * curveStartY + 2*(1-t)*t * controlY + Math.pow(t, 2) * curveEndY;
              return { x, y };
            };
            
            // Function to calculate tangent (derivative) at parameter t
            const bezierTangent = (t: number) => {
              const x = 2*(1-t) * (controlX - curveStartX) + 2*t * (curveEndX - controlX);
              const y = 2*(1-t) * (controlY - curveStartY) + 2*t * (curveEndY - controlY);
              return { x, y };
            };
            
            // Find the point on the curve that intersects with the node boundary
            // We'll work backwards from t=1 to find where the curve intersects the circle
            let bestT = 1.0;
            const nodeCenter = { x: toNode.position.x, y: toNode.position.y };
            
            // Binary search for the exact intersection point with node boundary
            let minT = 0.8; // Start search from near the end
            let maxT = 1.0;
            const tolerance = 0.001;
            
            for (let i = 0; i < 20; i++) { // Max 20 iterations for binary search
              const t = (minT + maxT) / 2;
              const point = bezierPoint(t);
              const distToCenter = Math.sqrt(
                Math.pow(point.x - nodeCenter.x, 2) + 
                Math.pow(point.y - nodeCenter.y, 2)
              );
              
              if (Math.abs(distToCenter - nodeRadius) < tolerance) {
                bestT = t;
                break;
              } else if (distToCenter > nodeRadius) {
                maxT = t;
              } else {
                minT = t;
              }
            }
            
            // Get the exact point and tangent at the intersection
            const intersectionPoint = bezierPoint(bestT);
            const tangent = bezierTangent(bestT);
            const tangentLength = Math.sqrt(tangent.x * tangent.x + tangent.y * tangent.y);
            
            if (tangentLength > 0.001) {
              arrowUnitX = tangent.x / tangentLength;
              arrowUnitY = tangent.y / tangentLength;
              endX = intersectionPoint.x;
              endY = intersectionPoint.y;
            } else {
              // Fallback: use direction from control point to node center
              const controlToNodeDx = toNode.position.x - controlX;
              const controlToNodeDy = toNode.position.y - controlY;
              const controlToNodeLength = Math.sqrt(controlToNodeDx * controlToNodeDx + controlToNodeDy * controlToNodeDy);
              
              if (controlToNodeLength > 0) {
                arrowUnitX = controlToNodeDx / controlToNodeLength;
                arrowUnitY = controlToNodeDy / controlToNodeLength;
                endX = toNode.position.x - arrowUnitX * nodeRadius;
                endY = toNode.position.y - arrowUnitY * nodeRadius;
              } else {
                // Final fallback to straight line direction
                arrowUnitX = unitX;
                arrowUnitY = unitY;
                endX = toNode.position.x - unitX * nodeRadius;
                endY = toNode.position.y - unitY * nodeRadius;
              }
            }
          } else {
            // For straight edges, use the original calculation
            arrowUnitX = unitX;
            arrowUnitY = unitY;
            endX = toNode.position.x - unitX * nodeRadius;
            endY = toNode.position.y - unitY * nodeRadius;
          }
          
          // Arrow head
          const arrowSize = 14;
          const arrowX1 = endX - arrowSize * arrowUnitX + arrowSize * arrowUnitY * 0.5;
          const arrowY1 = endY - arrowSize * arrowUnitY - arrowSize * arrowUnitX * 0.5;
          const arrowX2 = endX - arrowSize * arrowUnitX - arrowSize * arrowUnitY * 0.5;
          const arrowY2 = endY - arrowSize * arrowUnitY + arrowSize * arrowUnitX * 0.5;
          
          return (
            <polygon
              key={`arrow-${index}`}
              points={`${endX},${endY} ${arrowX1},${arrowY1} ${arrowX2},${arrowY2}`}
              className={`edge-arrow ${isHighlighted ? 'highlighted' : ''} ${isCycle ? 'cycle' : ''}`} 
            />
          );
        })}
      </svg>
    );
  };
  if (!task) {
    return (
      <MainLayout headerProps={{
        onReset: () => {},
        onNewTask: () => {},
        elapsedTime: 0
      }}>
        <div className="deadlock-container">
          <Card className="w-full max-w-2xl mx-auto">
            <CardContent className="flex items-center justify-center p-8">
              <div className="text-center space-y-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-muted-foreground">Loading deadlock detection task...</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout headerProps={{
      onReset: resetTask,
      onNewTask: generateNewTask,
      elapsedTime: elapsedTime
    }}>
      <div className="deadlock-container">
        <Card className="w-full max-w-7xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold">Deadlock Detection</CardTitle>
            <p className="text-xl text-muted-foreground">Cycle Finding Exercise</p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Graph Section */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg">Resource Allocation Graph</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="graph-container">
                    {renderGraph()}
                  </div>
                </CardContent>
              </Card>

              {/* Status and Controls Section */}
              <div className="space-y-4">
                {/* Visited Path */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Current Path</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="visited-nodes">
                      {state.visitedNodes.length === 0 ? (
                        <span className="text-muted-foreground text-sm">No path selected</span>
                      ) : (
                        state.visitedNodes.map((nodeId, index) => (
                          <span
                            key={`${nodeId}-${index}`}
                            className={`visited-node ${state.currentNode === nodeId ? 'current' : ''}`}
                          >
                            {nodeId}
                          </span>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Status Panel */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Status</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="status-item">
                      <span className="text-sm font-medium">Cycles Found:</span>
                      <span className="text-sm font-bold">{foundCyclesCount}/{totalCycles}</span>
                    </div>
                    <div className="status-item">
                      <span className="text-sm font-medium">Total Clicks:</span>
                      <span className="text-sm">{totalClicks}</span>
                    </div>
                    <div className="status-item">
                      <span className="text-sm font-medium">Current Node:</span>
                      <span className="text-sm">{state.currentNode || 'None'}</span>
                    </div>
                    {score !== null && (
                      <div className="status-item">
                        <span className="text-sm font-medium">Score:</span>
                        <span className="text-sm font-bold text-green-600">{score}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Feedback */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Feedback</CardTitle>
                  </CardHeader>
                  <CardContent className={`${feedback.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} border rounded-md p-3`}>
                    <p className={`text-sm m-0 ${feedback.isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                      {feedback.message || "Click on any node to start the cycle detection algorithm."}
                    </p>
                  </CardContent>
                </Card>

                {/* Found Cycles */}
                {state.foundCycles.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Found Cycles</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {state.foundCycles.map((cycle, index) => (
                          <div key={index} className="text-xs bg-green-100 border border-green-300 rounded px-2 py-1">
                            <span className="font-medium text-green-800">
                              Cycle {index + 1}: {cycle.slice(0, -1).join(' → ')} → {cycle[0]}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Legend */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Legend</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-2 text-xs">
                        <div className="legend-symbol process"></div>
                        <span>Process (P)</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <div className="legend-symbol resource"></div>
                        <span>Resource (R)</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <div className="legend-line allocation"></div>
                        <span>Allocation</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <div className="legend-line request"></div>
                        <span>Request</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <div className="w-4 h-4 bg-yellow-300 border-2 border-yellow-500 rounded-full"></div>
                        <span>Visited</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <div className="w-4 h-4 bg-orange-500 border-2 border-red-600 rounded-full"></div>
                        <span>Current</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Success Modal */}
        <SuccessModal
          isOpen={showSuccessModal}
          onClose={() => setShowSuccessModal(false)}
          onReset={resetTask}
          onNewTask={generateNewTask}
          successMessage={successMessage}
          timeNeeded={timeNeeded}
          score={score}
          taskToken={task ? btoa(JSON.stringify(task)) : undefined}
          onSaveScore={async (scoreData) => {
            await handleSaveScore(scoreData);
          }}
          showTokenShare={true}
          leaderboardData={leaderboardData}
        />

        {/* Warning Modal */}
        {showWarningModal && (
          <Modal
            isOpen={showWarningModal}
            onClose={() => {
              setShowWarningModal(false);
              generateNewTask();
            }}
          >
            <h2 className="modal-title">Invalid Task</h2>
            <p className="modal-text">The task could not be loaded. Please generate a new task.</p>
            
            <div className="modal-actions">
              <button 
                className="btn btn-primary" 
                onClick={() => {
                  setShowWarningModal(false);
                  generateNewTask();
                }}
              >
                Generate New Task
              </button>
            </div>
          </Modal>
        )}
      </div>

      <div className="leaderboard">
        <Leaderboard reloadTrigger={leaderboardReload} table="deadlock" />
      </div>
    </MainLayout>
  );
}
