import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  generateEEVDFTasks,
  Task,
  updateTaskMetrics,
  isTaskExecutable,
  calculateScore
} from "../utils/schedulerAlgorithm";
import { MainLayout } from "../layouts/MainLayout";
import "../assets/styles/SchedulerTrainer.css";
import Modal from "../components/Modal"; 
import { Leaderboard } from "../components/Leaderboard"; // <-- Import ergänzt
import "../assets/styles/Modal.css"


 const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

export default function SchedulerTrainer() {
  const { token } = useParams();
  const navigate = useNavigate();

  // Bereits vorhandene States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [userOrder, setUserOrder] = useState<string[]>([]);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Neue States für die Modals und Variablen aus deinem JSX
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showSaveScoreModal, setShowSaveScoreModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);

  const [successMessage, setSuccessMessage] = useState("Gut gemacht!");
  const [timeNeeded, setTimeNeeded] = useState(formatTime(elapsedTime));
  const [score, setScore] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");

  // Beispiel für aktuellen Task (hier der letzte Task in userOrder als Demo)
  const task = tasks.find(t => t.id === userOrder[userOrder.length - 1]) || tasks[0] || null;

  // Beispiel für reload Trigger
  const [reload, setReload] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  useEffect(() => {
    if (token) {
      try {
        const json = atob(token);
        const parsed = JSON.parse(json);
        if (parsed.tasks && Array.isArray(parsed.tasks)) {
          setTasks(parsed.tasks);
          setUserOrder(parsed.userOrder || []);
          setElapsedTime(parsed.elapsedTime || 0);
          setTimerActive(parsed.userOrder?.length !== parsed.tasks?.length);
          return;
        }
      } catch {}
    }
    resetTrainer();
  }, [token]);

  useEffect(() => {
    setTimeNeeded(formatTime(elapsedTime));
  }, [elapsedTime]);

  const resetTrainer = () => {
    const newTasks = generateEEVDFTasks();
    setTasks(newTasks);
    setUserOrder([]);
    setElapsedTime(0);
    setTimerActive(true);
    setErrorMessage("");

    const payload = { tasks: newTasks, userOrder: [], elapsedTime: 0 };
    const newToken = btoa(JSON.stringify(payload));
    navigate(`/scheduler/${newToken}`, { replace: true });
  };

  // Nutze resetTrainer als resetTask
  const resetTask = resetTrainer;

  // Beispiel-Implementierung für generateNewTask
  const generateNewTask = () => {
    resetTrainer();
    setScore(null);
    setSuccessMessage("Gut gemacht!");
  };

  // Beispiel für score speichern
  const handleSaveScore = (scoreData: {name: string; points: number}) => {
    // Hier Logik, z.B. API-Call oder localStorage
    console.log("Score gespeichert:", scoreData);
    setReload(prev => !prev); // leaderboard neu laden
  };

  const selectTask = (taskId: string) => {
    if (userOrder.includes(taskId)) return;

    const remainingTasks = tasks.filter((task) => !userOrder.includes(task.id));
    const valid = isTaskExecutable(remainingTasks, taskId);

    if (!valid) {
      setAttempts(prev=>prev+1)
      setErrorMessage("Task nicht ausführbar - wähle einen anderen Task");
      return;
    }

    setErrorMessage("");
    const updatedOrder = [...userOrder, taskId];
    setUserOrder(updatedOrder);
    const updatedTasks = tasks.map((task) =>
      updatedOrder.includes(task.id) ? task : updateTaskMetrics(task)
    );
    setTasks(updatedTasks);

    if (updatedOrder.length === tasks.length) {
      setTimerActive(false);
      setShowSuccessModal(true);  // Modal anzeigen wenn fertig
      // Beispiel Score berechnen (Zeit minus Anzahl Tasks * 10)
      const calculatedScore= calculateScore(elapsedTime,attempts)
      setScore(calculatedScore);

      const payload = { tasks, userOrder: updatedOrder, elapsedTime };
      const newToken = btoa(JSON.stringify(payload));
      navigate(`/scheduler/${newToken}`, { replace: true });
    }
  };

  const copyToken = () => {
    const payload = { tasks, userOrder, elapsedTime };
    const token = btoa(JSON.stringify(payload));
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

 

  return (
    <MainLayout headerProps={{ 
      onReset: resetTrainer,
      onNewTask: resetTrainer,
      elapsedTime: elapsedTime 
    }}>
      <div className="scheduler-container">
        <h1 className="scheduler-header">Scheduler Trainer</h1>

        <table className="task-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Lag</th>
              <th>VRuntime</th>
              <th>Virtual Deadline</th>
              <th>Actual Runtime</th>
              <th>Weight</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr
                key={task.id}
                onClick={() => selectTask(task.id)}
                className={userOrder.includes(task.id) ? "selected" : ""}
              >
                <td>{task.id}</td>
                <td>{task.lag.toFixed(2)}</td>
                <td>{task.vruntime.toFixed(2)}</td>
                <td>{task.virtualDeadline.toFixed(2)}</td>
                <td>{task.actualRuntime}</td>
                <td>{task.weight}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {errorMessage && (
          <div className="scheduler-feedback wrong">{errorMessage}</div>
        )}

        {userOrder.length > 0 && userOrder.length < tasks.length && (
          <div className="scheduler-sequence">
            <h3>Aktuelle Auswahl</h3>
            {userOrder.join(" → ")}
          </div>
        )}

        {userOrder.length === tasks.length && (
          <>
            <Modal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)}>
              <h2 className="modal-title">🎉 Task Solved!</h2>
              <p className="modal-text">{successMessage}</p>
              <p className="modal-text">⏱️ Time needed: {timeNeeded}</p>
              {score !== null && <p className="modal-text">🏆 Score: {score}</p>}

              <div className="token-container">
                <button
                  className="copy-button"
                  onClick={copyToken}
                >
                  {copied ? "✅ Copied!" : "📋 Copy Token"}
                </button>
                <pre className="token-box">{btoa(JSON.stringify(task))}</pre>
              </div>

              <div className="modal-actions">
                <button className="restart-button" onClick={() => {
                  setShowSuccessModal(false);
                  resetTask();
                }}>
                  🔁 Restart
                </button>
                <button className="new-task-button" onClick={() => {
                  setShowSuccessModal(false);
                  generateNewTask();
                }}>
                  ➕ New Task
                </button>
                <button className="save-score-button" onClick={() => {
                  setShowSuccessModal(false);
                  setShowSaveScoreModal(true);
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
              <Leaderboard reloadTrigger={reload} table="scheduler" />
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
}
