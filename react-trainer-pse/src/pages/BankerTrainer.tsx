import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Modal from "../components/Modal";
import { Leaderboard } from "../components/Leaderboard";
import { SuccessModal } from "../components/SuccessModal";
import {
  generateBankerTask,
  calculateNeed,
  checkSafeSequence,
  BankerTask,
  calculateScore
} from "../trainer-business-logic/bankerAlgorithm";
import { useLeaderboard } from "../hooks/useLeaderboard";

import "../assets/styles/BankerTrainer.css";
import "../assets/styles/Modal.css";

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
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [attempts, setAttempts] = useState<number>(0);
  const [score, setScore] = useState<number | null>(null);
  const { leaderboardData, handleSaveScore, reload } = useLeaderboard("banker");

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
    setShowSuccessModal(false);
    setAttempts(0);
    setScore(null);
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
      setAttempts(prev => prev + 1);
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
        const calculated = calculateScore(elapsedTime, attempts);
        setScore(calculated);
        setSuccessMessage("Task solved correctly! All processes selected in the right order.");
        setTimeNeeded(formatTime(elapsedTime));
        setShowSuccessModal(true);
      }

    } else {
      setFeedback({ message: `Process ${processId} cannot proceed safely`, isCorrect: false });
      setAttempts(prev => prev + 1);
    }
  };

  const checkForUnsafeState = () => {
    if (!task) return;

    if (!task.isSafe) {
      setSuccessMessage("Correct! There is no safe state.");
      setTimeNeeded(formatTime(elapsedTime));
      const calculated = calculateScore(elapsedTime, attempts);
      setScore(calculated);
      setShowSuccessModal(true);
    } else {
      setFeedback({ message: "Incorrect! There is a safe sequence.", isCorrect: false });
      setAttempts(prev => prev + 1);
    }
  };

  const resetTask = () => {
    if (task) {
      setAvailable(task.availableRes);
      setSafeSequence([]);
      setFeedback({ message: "", isCorrect: false });
      setAttempts(0);
      setScore(null);
      setStartTime(Date.now()); // Reset start time
      setElapsedTime(0);        // Reset elapsed time
      setSelectedRows([]);
    }
  };

  const renderMatrix = (
    matrix: number[][],
    rowHeaders: string[],
    colHeaders: string[]
  ) => {
    const headerRow = colHeaders.map(h => <th key={h}>{h}</th>);
    const bodyRows = matrix.map((row, i) => (
      <tr
        key={i}
        style={{ cursor: "pointer" }}
        className={selectedRows.includes(i) ? "selected" : ""}
        onClick={() => selectProcess(i)}
      >
        <td>{rowHeaders[i]}</td>
        {row.map((cell, j) => <td key={j}>{cell}</td>)}
      </tr>
    ));

    return (
      <table className="matrix-table">
        <thead>
          <tr>
            <th></th>
            {headerRow}
          </tr>
        </thead>
        <tbody>{bodyRows}</tbody>
      </table>
    );
  };

  // Handle browser back button to go to homepage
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

  if (!task) return <div>Loading...</div>;

  return (
    <MainLayout
      headerProps={{
        onReset: resetTask,
        onNewTask: generateNewTask,
        elapsedTime,
      }}
    >

      <div className="matrices-container">
        <div className="matrix-instruction">
          Select the processes in the correct order or identify an unsafe state:
        </div>

        <div className="matrix-wrapper">
          <h3>Allocation Matrix</h3>
          {renderMatrix(task.allocation, ['P1', 'P2', 'P3', 'P4', 'P5'], ['R1', 'R2', 'R3', 'R4'])}
        </div>

        <div className="matrix-wrapper">
          <h3>Max Matrix</h3>
          {renderMatrix(task.max, ['P1', 'P2', 'P3', 'P4', 'P5'], ['R1', 'R2', 'R3', 'R4'])}
        </div>

        <div className="matrix-wrapper">
          <h3>Available Resources</h3>
          <table className="available-table">
            <thead>
              <tr>
                {['R1', 'R2', 'R3', 'R4'].map((r, i) => (
                  <th key={i} className="header-cell">{r}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {available.map((val, i) => (
                  <td key={i}>{val}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="matrix-footer">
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
        </div>
      </div>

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
          // After saving, trigger a reload of the leaderboard
          // The reload state is managed by the hook, so just call handleSaveScore
          // and the hook will update reload, which triggers Leaderboard to refetch
        }}
        showTokenShare={true}
        leaderboardData={leaderboardData}
      />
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
      <div className="leaderboard">
        
        <Leaderboard reloadTrigger={reload} table="banker" />
      </div>
    </MainLayout>
  );
}
