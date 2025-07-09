

# Detailed Trainer Framework Documentation <!-- omit in toc -->

This section provides a comprehensive analysis of the trainer framework architecture, focusing on the non-business-logic aspects that are common across all trainer implementations.



- [1. Trainer Component Architecture Pattern](#1-trainer-component-architecture-pattern)
  - [1.1 Core Structure Template](#11-core-structure-template)
- [2. State Management Pattern](#2-state-management-pattern)
  - [2.1 Required State Categories](#21-required-state-categories)
    - [**Task State**](#task-state)
    - [**Algorithm State**](#algorithm-state)
    - [**UI Feedback State**](#ui-feedback-state)
    - [**Modal State**](#modal-state)
    - [**Performance Tracking State**](#performance-tracking-state)
  - [2.2 State Update Patterns](#22-state-update-patterns)
    - [**Immutable Updates**](#immutable-updates)
    - [**Conditional State Updates**](#conditional-state-updates)
- [3. React Hooks Integration](#3-react-hooks-integration)
  - [3.1 Core Framework Hooks](#31-core-framework-hooks)
    - [**Router Integration**](#router-integration)
    - [**Custom Leaderboard Hook**](#custom-leaderboard-hook)
  - [3.2 Essential useEffect Patterns](#32-essential-useeffect-patterns)
    - [**Timer Management**](#timer-management)
    - [**Browser Back Button Override**](#browser-back-button-override)
    - [**Task Initialization**](#task-initialization)
    - [**Completion Detection**](#completion-detection)
- [4. Event Handling Patterns](#4-event-handling-patterns)
  - [4.1 User Interaction Handlers](#41-user-interaction-handlers)
    - [**Main Interaction Handler Template**](#main-interaction-handler-template)
  - [4.2 Control Handlers](#42-control-handlers)
    - [**Reset Task Handler**](#reset-task-handler)
    - [**Generate New Task Handler**](#generate-new-task-handler)
- [5. UI Component Patterns](#5-ui-component-patterns)
  - [5.1 Layout Structure](#51-layout-structure)
    - [**Main Layout Integration**](#main-layout-integration)
  - [5.2 Status Panel Components](#52-status-panel-components)
    - [**Current State Display**](#current-state-display)
    - [**Performance Status**](#performance-status)
    - [**Feedback Display**](#feedback-display)
  - [5.3 Loading State](#53-loading-state)
- [6. Modal Integration Patterns](#6-modal-integration-patterns)
  - [6.1 Success Modal](#61-success-modal)
  - [6.2 Warning Modal](#62-warning-modal)
- [7. CSS Architecture Pattern](#7-css-architecture-pattern)
  - [7.1 Container Structure](#71-container-structure)
  - [7.2 Interactive Element Styles](#72-interactive-element-styles)
  - [7.3 Feedback Styles](#73-feedback-styles)
  - [7.4 Animation Patterns](#74-animation-patterns)
- [8. Performance Tracking Integration](#8-performance-tracking-integration)
  - [8.1 Metrics Collection](#81-metrics-collection)
  - [8.2 Score Calculation Pattern](#82-score-calculation-pattern)
- [9. Task Sharing System](#9-task-sharing-system)
  - [9.1 URL Token Generation](#91-url-token-generation)
  - [9.2 Token Loading](#92-token-loading)
- [10. Error Handling Patterns](#10-error-handling-patterns)
  - [10.1 Graceful Degradation](#101-graceful-degradation)
  - [10.2 Validation Patterns](#102-validation-patterns)
- [11. Reusable Implementation Checklist](#11-reusable-implementation-checklist)
  - [11.1 Required Imports](#111-required-imports)
  - [11.2 Required State](#112-required-state)
  - [11.3 Required Effects](#113-required-effects)
  - [11.4 Required Event Handlers](#114-required-event-handlers)
  - [11.5 Required UI Components](#115-required-ui-components)
  - [11.6 Required CSS Classes](#116-required-css-classes)


## 1. Trainer Component Architecture Pattern

All trainer components follow a consistent architectural pattern that can be replicated for new trainers:

### 1.1 Core Structure Template

```typescript
export default function [AlgorithmName]Trainer() {
  // 1. Router Integration
  const { token } = useParams();
  const navigate = useNavigate();
  
  // 2. State Management
  const [task, setTask] = useState<[AlgorithmName]Task | null>(null);
  const [state, setState] = useState<[AlgorithmName]State>({...});
  
  // 3. UI State
  const [feedback, setFeedback] = useState({ message: "", isCorrect: false });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  
  // 4. Performance Tracking
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [totalClicks, setTotalClicks] = useState<number>(0);
  const [score, setScore] = useState<number | null>(null);
  
  // 5. Leaderboard Integration
  const { leaderboardData, handleSaveScore, reload: leaderboardReload } = useLeaderboard("[algorithm-name]");
  
  // 6. Framework Effects (Timer, Navigation, Task Loading)
  // 7. Business Logic Functions
  // 8. UI Rendering Functions
  
  return (
    <MainLayout headerProps={{...}}>
      {/* Main Content */}
      <SuccessModal {...} />
      <Leaderboard reloadTrigger={leaderboardReload} table="[algorithm-name]" />
    </MainLayout>
  );
}
```

---

## 2. State Management Pattern

### 2.1 Required State Categories

Every trainer implements these state categories:

#### **Task State**
```typescript
const [task, setTask] = useState<[Algorithm]Task | null>(null);
```
- Contains the generated problem data
- Loaded from URL token or generated fresh
- Null during loading phase

#### **Algorithm State**
```typescript
const [state, setState] = useState<[Algorithm]State>({
  // Path/progress tracking
  visitedNodes: [],
  currentNode: null,
  // Visual highlighting
  highlightedPath: [],
  highlightedEdges: [],
  // Solution tracking
  foundSolutions: [],
  isCompleted: false
});
```

#### **UI Feedback State**
```typescript
const [feedback, setFeedback] = useState({ 
  message: "", 
  isCorrect: false 
});
```

#### **Modal State**
```typescript
const [showSuccessModal, setShowSuccessModal] = useState(false);
const [showWarningModal, setShowWarningModal] = useState(false);
```

#### **Performance Tracking State**
```typescript
const [startTime, setStartTime] = useState<number | null>(null);
const [elapsedTime, setElapsedTime] = useState<number>(0);
const [totalClicks, setTotalClicks] = useState<number>(0);
const [score, setScore] = useState<number | null>(null);
```

### 2.2 State Update Patterns

#### **Immutable Updates**
```typescript
setState(prevState => ({
  ...prevState,
  newProperty: newValue,
  arrayProperty: [...prevState.arrayProperty, newItem]
}));
```

#### **Conditional State Updates**
```typescript
if (condition && !state.isCompleted) {
  setState(prevState => ({ ...prevState, ... }));
}
```

---

## 3. React Hooks Integration

### 3.1 Core Framework Hooks

#### **Router Integration**
```typescript
const { token } = useParams(); // Get shared task token
const navigate = useNavigate(); // Navigation control
```

#### **Custom Leaderboard Hook**
```typescript
const { leaderboardData, handleSaveScore, reload: leaderboardReload } = useLeaderboard("[table-name]");
```

### 3.2 Essential useEffect Patterns

#### **Timer Management**
```typescript
useEffect(() => {
  const interval = setInterval(() => {
    if (startTime) {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }
  }, 1000);
  return () => clearInterval(interval);
}, [startTime]);
```

#### **Browser Back Button Override**
```typescript
useEffect(() => {
  const handlePopState = (event: PopStateEvent) => {
    event.preventDefault();
    navigate("/", { replace: true });
  };
  
  window.history.pushState(null, "", window.location.pathname);
  window.addEventListener("popstate", handlePopState);
  
  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
}, [navigate]);
```

#### **Task Initialization**
```typescript
useEffect(() => {
  if (token) {
    try {
      const json = atob(token);
      const taskData = JSON.parse(json);
      setTask(taskData);
      setState(prevState => ({ ...prevState, /* merge task data */ }));
    } catch (error) {
      console.error("Error loading token:", error);
      setShowWarningModal(true);
    }
  } else {
    generateNewTask();
  }
  setStartTime(Date.now());
}, [token]);
```

#### **Completion Detection**
```typescript
useEffect(() => {
  if (task && !state.isCompleted && /* completion condition */) {
    setState(prevState => ({ ...prevState, isCompleted: true }));
    const finalScore = calculate[Algorithm]Score(/* parameters */);
    setScore(finalScore);
    setSuccessMessage(/* success message */);
    setTimeNeeded(formatTime(elapsedTime));
    setShowSuccessModal(true);
  }
}, [/* dependencies for completion check */]);
```

---

## 4. Event Handling Patterns

### 4.1 User Interaction Handlers

#### **Main Interaction Handler Template**
```typescript
const handleUserAction = (actionData: any) => {
  if (!task || state.isCompleted) return; // Guard clause
  
  setTotalClicks(prev => prev + 1); // Performance tracking
  
  // Validation logic
  if (!isValidAction(actionData)) {
    setFeedback({ 
      message: "Invalid action!", 
      isCorrect: false 
    });
    setTimeout(() => setFeedback({ message: "", isCorrect: true }), 2500);
    return;
  }
  
  // State updates
  setState(prevState => ({
    ...prevState,
    // Update based on action
  }));
  
  // Feedback
  setFeedback({ 
    message: "Action successful", 
    isCorrect: true 
  });
};
```

### 4.2 Control Handlers

#### **Reset Task Handler**
```typescript
const resetTask = () => {
  if (task) {
    setState({
      // Reset to initial state with task data
    });
    setFeedback({ message: "Task reset. [Instructions]", isCorrect: true });
    setTotalClicks(0);
    setStartTime(Date.now());
    setElapsedTime(0);
  }
};
```

#### **Generate New Task Handler**
```typescript
const generateNewTask = useCallback(() => {
  setShowSuccessModal(false);
  setTotalClicks(0);
  setScore(null);
  
  const newTask = generate[Algorithm]Task();
  const newToken = btoa(JSON.stringify(newTask));
  navigate(`/[route]/${newToken}`);
  
  setTask(newTask);
  setState({
    // Initial state with new task
  });
  
  setFeedback({ message: "[Initial instructions]", isCorrect: true });
  setStartTime(Date.now());
  setElapsedTime(0);
}, [navigate]);
```

---

## 5. UI Component Patterns

### 5.1 Layout Structure

#### **Main Layout Integration**
```tsx
<MainLayout headerProps={{
  onReset: resetTask,
  onNewTask: generateNewTask,
  elapsedTime: elapsedTime
}}>
  <div className="[algorithm]-container">
    <Card className="w-full max-w-7xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold">[Algorithm Name]</CardTitle>
        <p className="text-xl text-muted-foreground">[Subtitle]</p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main interaction area */}
          <Card className="lg:col-span-2">
            {/* Algorithm-specific content */}
          </Card>
          
          {/* Status and controls */}
          <div className="space-y-4">
            {/* Status panels */}
          </div>
        </div>
      </CardContent>
    </Card>
    
    {/* Modals */}
    <SuccessModal {...} />
    {showWarningModal && <Modal {...} />}
  </div>
  
  <div className="leaderboard">
    <Leaderboard reloadTrigger={leaderboardReload} table="[algorithm]" />
  </div>
</MainLayout>
```

### 5.2 Status Panel Components

#### **Current State Display**
```tsx
<Card>
  <CardHeader>
    <CardTitle className="text-sm">Current State</CardTitle>
  </CardHeader>
  <CardContent>
    {/* State visualization */}
  </CardContent>
</Card>
```

#### **Performance Status**
```tsx
<Card>
  <CardHeader>
    <CardTitle className="text-sm">Status</CardTitle>
  </CardHeader>
  <CardContent className="space-y-2">
    <div className="status-item">
      <span className="text-sm font-medium">Progress:</span>
      <span className="text-sm font-bold">{progress}/{total}</span>
    </div>
    <div className="status-item">
      <span className="text-sm font-medium">Total Clicks:</span>
      <span className="text-sm">{totalClicks}</span>
    </div>
    {score !== null && (
      <div className="status-item">
        <span className="text-sm font-medium">Score:</span>
        <span className="text-sm font-bold text-green-600">{score}</span>
      </div>
    )}
  </CardContent>
</Card>
```

#### **Feedback Display**
```tsx
<Card>
  <CardHeader>
    <CardTitle className="text-sm">Feedback</CardTitle>
  </CardHeader>
  <CardContent className={`${feedback.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} border rounded-md p-3`}>
    <p className={`text-sm m-0 ${feedback.isCorrect ? 'text-green-800' : 'text-red-800'}`}>
      {feedback.message || "[Default instructions]"}
    </p>
  </CardContent>
</Card>
```

### 5.3 Loading State

```tsx
if (!task) {
  return (
    <MainLayout headerProps={{
      onReset: () => {},
      onNewTask: () => {},
      elapsedTime: 0
    }}>
      <div className="[algorithm]-container">
        <Card className="w-full max-w-2xl mx-auto">
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center space-y-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-muted-foreground">Loading [algorithm] task...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
```

---

## 6. Modal Integration Patterns

### 6.1 Success Modal

```tsx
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
```

### 6.2 Warning Modal

```tsx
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
```

---

## 7. CSS Architecture Pattern

### 7.1 Container Structure

```css
.[algorithm]-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.[algorithm]-main {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .[algorithm]-main {
    grid-template-columns: 1fr;
  }
}
```

### 7.2 Interactive Element Styles

```css
/* Interactive elements */
.[algorithm]-interactive {
  cursor: pointer;
  transition: all 0.2s ease;
}

.[algorithm]-interactive:hover {
  transform: scale(1.05);
}

.[algorithm]-interactive.selected {
  background: #ffd700;
  border-color: #ffcc00;
}

.[algorithm]-interactive.current {
  background: #ff6b35;
  border-color: #ff4500;
  color: white;
}

.[algorithm]-interactive.correct {
  background: #4caf50;
  border-color: #45a049;
}

.[algorithm]-interactive.error {
  background: #ffcdd2;
  border-color: #d32f2f;
  animation: error-pulse 0.5s ease-in-out;
}
```

### 7.3 Feedback Styles

```css
.feedback {
  border-radius: 8px;
  padding: 12px;
  min-height: 50px;
}

.feedback.success {
  border-color: #10b981;
  background-color: #ecfdf5;
  color: #065f46;
}

.feedback.error {
  border-color: #ef4444;
  background-color: #fef2f2;
  color: #991b1b;
}
```

### 7.4 Animation Patterns

```css
@keyframes error-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

@keyframes success-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

@keyframes loading-spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
```

---

## 8. Performance Tracking Integration

### 8.1 Metrics Collection

```typescript
// Timer tracking
const [startTime, setStartTime] = useState<number | null>(null);
const [elapsedTime, setElapsedTime] = useState<number>(0);

// Interaction tracking
const [totalClicks, setTotalClicks] = useState<number>(0);

// Score calculation
const [score, setScore] = useState<number | null>(null);

// Utility function
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};
```

### 8.2 Score Calculation Pattern

```typescript
// In business logic file
export function calculate[Algorithm]Score(
  timeInSeconds: number,
  totalClicks: number,
  foundSolutions: number,
  totalSolutions: number
): number {
  const baseScore = 1000;
  const timePenalty = Math.max(0, timeInSeconds - 30) * 2;
  const clickPenalty = Math.max(0, totalClicks - totalSolutions * 3) * 5;
  const completionBonus = foundSolutions === totalSolutions ? 200 : 0;
  const efficiencyBonus = foundSolutions > 0 ? (foundSolutions / totalSolutions) * 100 : 0;
  
  return Math.max(0, Math.floor(baseScore - timePenalty - clickPenalty + completionBonus + efficiencyBonus));
}
```

---

## 9. Task Sharing System

### 9.1 URL Token Generation

```typescript
// Generate shareable task
const newTask = generate[Algorithm]Task();
const newToken = btoa(JSON.stringify(newTask));
navigate(`/[algorithm]/${newToken}`);
```

### 9.2 Token Loading

```typescript
// Load from token
useEffect(() => {
  if (token) {
    try {
      const json = atob(token);
      const taskData = JSON.parse(json);
      setTask(taskData);
      // Initialize state with task data
    } catch (error) {
      console.error("Error loading token:", error);
      setShowWarningModal(true);
    }
  } else {
    generateNewTask();
  }
}, [token]);
```

---

## 10. Error Handling Patterns

### 10.1 Graceful Degradation

```typescript
// Guard clauses
if (!task || state.isCompleted) return;

// Try-catch for data operations
try {
  const result = processData(data);
  updateState(result);
} catch (error) {
  console.error("Processing error:", error);
  setFeedback({ 
    message: "An error occurred. Please try again.", 
    isCorrect: false 
  });
}
```

### 10.2 Validation Patterns

```typescript
// Input validation
const validateInput = (input: any): { isValid: boolean; message: string } => {
  if (!input) {
    return { isValid: false, message: "Input is required" };
  }
  // Additional validation logic
  return { isValid: true, message: "" };
};
```

---

## 11. Reusable Implementation Checklist

When implementing a new trainer, ensure these framework elements are included:

### 11.1 Required Imports
- [ ] React hooks (useState, useEffect, useCallback, useMemo)
- [ ] Router hooks (useParams, useNavigate)
- [ ] UI components (Card, Button, etc.)
- [ ] Custom hooks (useLeaderboard)
- [ ] Business logic functions
- [ ] Layout components (MainLayout)
- [ ] Modal components (SuccessModal, Modal)

### 11.2 Required State
- [ ] Task data state
- [ ] Algorithm-specific state
- [ ] UI feedback state
- [ ] Modal visibility states
- [ ] Performance tracking states

### 11.3 Required Effects
- [ ] Timer management
- [ ] Browser navigation override
- [ ] Task initialization
- [ ] Completion detection

### 11.4 Required Event Handlers
- [ ] Main user interaction handler
- [ ] Reset task handler
- [ ] Generate new task handler

### 11.5 Required UI Components
- [ ] Loading state
- [ ] Main interaction area
- [ ] Status panels
- [ ] Feedback display
- [ ] Success modal
- [ ] Warning modal
- [ ] Leaderboard integration

### 11.6 Required CSS Classes
- [ ] Container styles
- [ ] Interactive element styles
- [ ] State-based styling
- [ ] Animation styles
- [ ] Responsive breakpoints
