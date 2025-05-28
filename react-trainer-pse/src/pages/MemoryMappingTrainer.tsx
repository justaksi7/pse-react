import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Modal from "../components/Modal";
import { MainLayout } from "../layouts/MainLayout";
import { generateMemoryMappingTask, MemoryMappingTask, calculateScore } from "../utils/memoryMappingAlgorithm";
import "../assets/styles/MemoryMappingTrainer.css";
import { Leaderboard } from "../components/Leaderboard";

export default function MemoryMappingTrainer() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState<MemoryMappingTask | null>(null);
  const [userMappings, setUserMappings] = useState<number[]>([]);
  const [feedback, setFeedback] = useState({ message: "", isCorrect: false });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [showSaveScoreModal, setShowSaveScoreModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [timeNeeded, setTimeNeeded] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [attempts, setAttempts] = useState(0);
  const [score, setScore] = useState<number | null>(null);
  const [reload, setReload] = useState(0);
  const [name, setName] = useState("");

  // update elapsed time every second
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
    return `${mins.toString().padStart(2, "0")}\:${secs.toString().padStart(2, "0")}`;
  };

  // Initialize task
  useEffect(() => {
    if (token) {
      try {
        const json = atob(token);
        const data: MemoryMappingTask = JSON.parse(json);
        setTask(data);
        setUserMappings(Array(data.virtualAddresses.length).fill(0));
      } catch {
        setShowWarningModal(true);
      }
    } else {
      generateNewTask();
    }
    setStartTime(Date.now());
  }, [token]);


  const generateNewTask = useCallback(() => {
    setShowSuccessModal(false);
    setAttempts(0);
    setScore(null);
    const newTask = generateMemoryMappingTask();
    const newToken = btoa(JSON.stringify(newTask));
    navigate(`/mapping/${newToken}`);
    setTask(newTask);
    setUserMappings(Array(newTask.virtualAddresses.length).fill(0));
    setFeedback({ message: "", isCorrect: false });
    setStartTime(Date.now());
    setElapsedTime(0);
  }, [navigate]);

  const resetTask = () => {
    setShowSuccessModal(false);
    setAttempts(0);
    setScore(null);
    if (task) {
      setUserMappings(Array(task.virtualAddresses.length).fill(0));
      setFeedback({ message: "", isCorrect: false });
      setStartTime(Date.now());
      setElapsedTime(0);
    }
  };

  const handleInputChange = (index: number, value: number) => {
    const updated = [...userMappings];
    updated[index] = value;
    setUserMappings(updated);
  };

  const handleSubmit = () => {
    if (!task) return;
    // Check for mappings outside valid frame range
    const invalidIndex = userMappings.findIndex(
      (m) => m < 0 || m >= task.frameCount
    );
    if (invalidIndex !== -1) {
      setAttempts(prev => prev + 1);
      setFeedback({
        message: `Ungültige Zuordnung in Zeile ${invalidIndex + 1}: Rahmen ${userMappings[invalidIndex]} liegt außerhalb des Bereichs 0 bis ${task.frameCount - 1}.`,
        isCorrect: false,
      });
      return;
    }
    // Identify incorrect mappings
    const wrongIndices = userMappings
      .map((m, i) => (m !== task.correctMappings[i] ? i : -1))
      .filter((i) => i !== -1);
    if (wrongIndices.length > 0) {
      setAttempts(prev => prev + 1);
      const rows = wrongIndices.map((i) => i + 1).join(', ');
      setFeedback({
        message: `Falsche Zuordnung in Zeilen: ${rows}.`,
        isCorrect: false,
      });
      return;
    }
    // All correct
    setFeedback({ message: "", isCorrect: true });
    setTimeNeeded(formatTime(elapsedTime));
    setSuccessMessage("Alle Zuordnungen sind korrekt!");
    const calculated = calculateScore(elapsedTime, attempts);
    setScore(calculated);
    setShowSuccessModal(true);
  };

  const handleSaveScore = async (scoreData: { name: string; points: number }) => {
    try {
      const response = await fetch("http://localhost:3001/leaderboard/memory", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(scoreData),
      });
      if (!response.ok) throw new Error("Error saving score");
      setReload(prev => prev + 1);
    } catch (error) {
      console.error(error);
    }
  };

  if (!task) return <div>Loading...</div>;

  return (
    <MainLayout
      headerProps={{
        onReset: resetTask,
        onNewTask: generateNewTask,
        elapsedTime,
      }}
    >
      <div className="page-header mb-4">
        <h1 className="text-2xl font-bold">Memory Mapping Trainer</h1>
        <p className="mt-2">Ordne die virtuellen Adressen den physischen Page-Frames korrekt zu.</p>
      </div>
      <div className="memory-mapping">
        <div className="task-info">
          <p>Page Size: {task.pageSize}</p>
          <p>Frame Count: {task.frameCount}</p>
        </div>
        <table>
          <thead>
            <tr><th>Virtual Address</th><th>Frame Mapping</th></tr>
          </thead>
          <tbody>
            {task.virtualAddresses.map((addr, i) => (
              <tr key={i}>
                <td>{addr}</td>
                <td>
                  <input
                    type="number"
                    value={userMappings[i]}
                    onChange={e => handleInputChange(i, parseInt(e.target.value) || 0)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button onClick={handleSubmit}>Check Mappings</button>
        {!showSuccessModal && feedback.message && <div className={`feedback ${feedback.isCorrect ? "correct" : "wrong"}`}>{feedback.message}</div>}
        <Modal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)}>
          <h2>Task Solved!</h2>
          <p>{successMessage}</p>
          <p>Time needed: {timeNeeded}</p>
          {score !== null && <p>Punkte: {score}</p>}
          <div className="token-container">
            <button onClick={() => navigator.clipboard.writeText(btoa(JSON.stringify(task)))}>Copy Token</button>
            <pre>{btoa(JSON.stringify(task))}</pre>
          </div>
          <div className="modal-actions">
            <button onClick={() => { setShowSuccessModal(false); resetTask(); }}>Restart</button>
            <button onClick={() => { setShowSuccessModal(false); generateNewTask(); }}>New Task</button>
            <button className="save-score-button" onClick={() => {
              setShowSuccessModal(false);
              setShowSaveScoreModal(true);
              // Save score logic here
            }}>
              💾 Save Score
            </button>
          </div>
        </Modal>
        <Modal isOpen={showSaveScoreModal} onClose={() => setShowSaveScoreModal(false)}>
          <h2>Save Score</h2>
          <p>Enter your name to save your score:</p>
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <button onClick={() => {
            if (name.trim() === "") {
              alert("Please enter a valid name.");
              return;
            }
            if (score === null) {
              alert("Score is not available.");
              return;
            }
            const scoreData = {
              name,
              points: score,
            };
            handleSaveScore(scoreData);
            setShowSaveScoreModal(false);
          }}>Save</button>
          <button onClick={() => setShowSaveScoreModal(false)}>Cancel</button>
        </Modal>
        <Modal isOpen={showWarningModal} onClose={() => { setShowWarningModal(false); generateNewTask(); }}>
          <h2>Invalid Token</h2>
          <p>The provided token is not valid. A new one will be generated.</p>
          <button onClick={() => { setShowWarningModal(false); generateNewTask(); }}>OK</button>
        </Modal>
        <div className="leaderboard">
          <h2>Leaderboard</h2>
          <Leaderboard reloadTrigger={reload} table="memory" />
        </div>
      </div>
    </MainLayout>
  );
}