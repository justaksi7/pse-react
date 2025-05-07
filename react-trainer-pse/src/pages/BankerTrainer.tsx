import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Modal from "../components/Modal";
import Timer from "../components/Timer";
import {
  generateBankerTask,
  calculateNeed,
  checkSafeSequence,
  BankerTask,
} from "../utils/bankerAlgorithm";

import "../assets/styles/BankerTrainer.css";
import { MainLayout } from "../layouts/MainLayout";

export default function BankerAlgorithm() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState<BankerTask | null>(null);
  const [safeSequence, setSafeSequence] = useState<string[]>([]);
  const [available, setAvailable] = useState<number[]>([]);
  const [feedback, setFeedback] = useState({ message: "", isCorrect: false });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [timeNeeded, setTimeNeeded] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);  // State for toggling explanation

  // Timer logic
  useEffect(() => {
    let interval: number;
    if (startTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [startTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Initialize task
  useEffect(() => {
    if (token) {
      try {
        const json = atob(token);
        const taskData = JSON.parse(json);
        const needMatrix = calculateNeed(taskData.allocation, taskData.max);
        setTask({
          ...taskData,
          need: needMatrix,
          isSafe: checkSafeSequence(taskData.allocation, taskData.max, taskData.availableRes),
        });
        setAvailable(taskData.availableRes);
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
    const processCount = 5;
    const resourceCount = 4;
    const newTask = generateBankerTask(processCount, resourceCount);
    const newToken = btoa(JSON.stringify(newTask));
    navigate(`/bankers/${newToken}`);
    setTask(newTask);
    setAvailable(newTask.availableRes);
    setSafeSequence([]);
    setFeedback({ message: "", isCorrect: false });
    setStartTime(Date.now());
    setElapsedTime(0);
    setSelectedRows([]);
  }, [navigate]);

  const selectProcess = (index: number) => {
    if (!task) return;

    const processId = `P${index + 1}`;
    if (safeSequence.includes(processId)) {
      setFeedback({ message: `Process ${processId} already selected`, isCorrect: false });
      return;
    }

    if (task.need[index].every((needVal, j) => needVal <= available[j])) {
      const newAvailable = available.map((a, j) => a + task.allocation[index][j]);
      const newSequence = [...safeSequence, processId];

      setAvailable(newAvailable);
      setSafeSequence(newSequence);
      setFeedback({ message: `Added process: ${processId}`, isCorrect: true });
      setSelectedRows([...selectedRows, index]);

      if (newSequence.length === task.allocation.length) {
        setSuccessMessage("Task solved correctly! All processes selected in the right order.");
        setTimeNeeded(formatTime(elapsedTime));
        setShowSuccessModal(true);
      }
    } else {
      setFeedback({ message: `Process ${processId} cannot proceed safely`, isCorrect: false });
    }
  };

  const checkForUnsafeState = () => {
    if (!task) return;

    if (!task.isSafe) {
      setSuccessMessage("Correct! There is no safe state.");
      setTimeNeeded(formatTime(elapsedTime));
      setShowSuccessModal(true);
    } else {
      setFeedback({ message: "Incorrect! There is a safe sequence.", isCorrect: false });
    }
  };

  const resetTask = () => {
    if (task) {
      setAvailable(task.availableRes);
      setSafeSequence([]);
      setFeedback({ message: "", isCorrect: false });
      setStartTime(Date.now());
      setElapsedTime(0);
    }
  };

  const renderMatrix = (matrix: number[][], rowHeaders: string[], colHeaders: string[]) => {
    const headerRow = colHeaders.map(h => <th key={h}>{h}</th>);
    const bodyRows = matrix.map((row, i) => (
      <tr
        key={i}
        style={{ cursor: "pointer" }}
        className={selectedRows.includes(i) ? "selected" : ""}
        onClick={() => selectProcess(i)}
      >
        <th>{rowHeaders[i]}</th>
        {row.map((cell, j) => <td key={j}>{cell}</td>)}
      </tr>
    ));

    return (
      <table>
        <thead>
          <tr><th></th>{headerRow}</tr>
        </thead>
        <tbody>{bodyRows}</tbody>
      </table>
    );
  };

  const toggleExplanation = () => {
    setShowExplanation(prev => !prev);
  };

  if (!task) return <div>Loading...</div>;

  return (
    <MainLayout>
      <div className="banker-algorithm">
        <div className="controls">
          <div className="time-reset-group">
            <span className="timer-label">Time: <Timer startTime={startTime} /></span>
            <button onClick={resetTask} className="reset-button">Reset Task</button>
          </div>
          <div className="task-actions">
            <button onClick={generateNewTask}>New Task</button>
          </div>
        </div>

        <div className="matrices-container">
          {renderMatrix(task.allocation, ['P1', 'P2', 'P3', 'P4', 'P5'], ['R1', 'R2', 'R3', 'R4'])}
          {renderMatrix(task.max, ['P1', 'P2', 'P3', 'P4', 'P5'], ['R1', 'R2', 'R3', 'R4'])}
          <div>
            <h3>Available Resources</h3>
            <table>
              <thead>
                <tr>{['R1', 'R2', 'R3', 'R4'].map((r, i) => <th key={i}>{r}</th>)}</tr>
              </thead>
              <tbody>
                <tr>{available.map((val, i) => <td key={i}>{val}</td>)}</tr>
              </tbody>
            </table>
          </div>
        </div>

        <button onClick={checkForUnsafeState} className="unsafe-button">
          Unsafe State
        </button>

        {feedback.message && (
          <div className={`feedback ${feedback.isCorrect ? "correct" : "wrong"}`}>
            {feedback.message}
          </div>
        )}

        <div className="sequence-display">
          <h3>Safe Sequence:</h3>
          <p>{safeSequence.length > 0 ? safeSequence.join(" → ") : "No selection"}</p>
        </div>

        <button className="toggle-explanation" onClick={toggleExplanation}>
          {showExplanation ? "Hide Erklärung" : "Show Erklärung"}
        </button>

        {showExplanation && (
          <div className="explanation">
            <h3>Erklärung</h3>
            <p>
              This section explains the concepts behind the Banker's Algorithm...
              {/* Add your explanation here */}
            </p>
          </div>
        )}

        <Modal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)}>
          <h2>Task Solved!</h2>
          <p>{successMessage}</p>
          <p>Time needed: {timeNeeded}</p>
          <div className="token-container">
            <button onClick={() => navigator.clipboard.writeText(btoa(JSON.stringify(task)))}>Copy Token</button>
            <pre>{btoa(JSON.stringify(task))}</pre>
          </div>
          <div className="modal-actions">
            <button onClick={() => {
              setShowSuccessModal(false);
              resetTask();
            }}>Restart</button>
            <button onClick={() => {
              setShowSuccessModal(false);
              generateNewTask();
            }}>New Task</button>
          </div>
        </Modal>

        <Modal isOpen={showWarningModal} onClose={() => {
          setShowWarningModal(false);
          generateNewTask();
        }}>
          <h2>Invalid Token</h2>
          <p>The provided token is not valid. A new one will be generated.</p>
          <button onClick={() => {
            setShowWarningModal(false);
            generateNewTask();
          }}>OK</button>
        </Modal>
      </div>
    </MainLayout>
  );
}
