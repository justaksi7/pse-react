// src/components/Header.tsx
import React from "react";
import Timer from "./Timer";  // You must have a Timer component

interface HeaderProps {
  onReset: () => void;
  onNewTask: () => void;
  elapsedTime: number;
  showExplanation: boolean;
  toggleExplanation: () => void;
}

const Header: React.FC<HeaderProps> = ({
  onReset,
  onNewTask,
  elapsedTime,
  showExplanation,
  toggleExplanation,
}) => (
  // Header.tsx
<header className="header">
  <div className="time-reset-group">
    <span className="timer-label">
      Time: <Timer onTick={() => {}} startValue={elapsedTime} />
    </span>
    <button onClick={onReset} className="reset-button">Reset Task</button>
    <button onClick={onNewTask} className="new-task-button">New Task</button>
  </div>

  <button className="toggle-explanation" onClick={toggleExplanation}>
    {showExplanation ? "Hide Erklärung" : "Show Erklärung"}
  </button>
</header>

);

export default Header;
