import React, { useState } from "react";
import Timer from "./Timer";
import MarkdownViewer from "./MarkdownViewer";
import { useFetchMarkdown } from "../hooks/useFetchMarkdown";
import "../assets/styles/Header.css";

interface HeaderProps {
  onReset: () => void;
  onNewTask: () => void;
  elapsedTime: number;
}

const Header: React.FC<HeaderProps> = ({ onReset, onNewTask, elapsedTime }) => {
  const [showExplanation, setShowExplanation] = useState(false);
  const markdown = useFetchMarkdown(showExplanation);

  return (
    <header className="header-container">
      <div className="header-top">
        <a href="/" className="logo">PSE-React-Trainer</a>
      </div>

      <div className="header-actions">
        <div className="left-buttons">
          <span className="timer-label">
            Time: <Timer onTick={() => {}} startValue={elapsedTime} />
          </span>
          <button onClick={onReset} className="reset-button">Reset Task</button>
        </div>

        <div className="right-buttons">
          <button className="toggle-explanation" onClick={() => setShowExplanation(prev => !prev)}>
            {showExplanation ? 'Hide explanation' : 'Show explanation'}
          </button>
          <button onClick={onNewTask} className="new-task-button">New Task</button>
        </div>
      </div>

      {showExplanation && (
        <div className="explanation">
          <h3>Erklärung</h3>
          <MarkdownViewer markdown={markdown} />
        </div>
      )}
    </header>
  );
};

export default Header;
