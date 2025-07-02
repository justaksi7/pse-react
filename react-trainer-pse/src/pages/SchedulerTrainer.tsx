import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  generateEEVDFTasks,
  isTaskExecutable,
  verifyTaskValues,
  verifyNonExecutedTasks,
  Task,
  calculateScore,
} from "../utils/schedulerAlgorithm";
import { MainLayout } from "../layouts/MainLayout";
import "../assets/styles/SchedulerTrainer.css";
import Modal from "../components/Modal";
import { Leaderboard } from "../components/Leaderboard";
import "../assets/styles/Modal.css";

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
};

export default function SchedulerTrainer() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [userOrder, setUserOrder] = useState<string[]>([]);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(true);
  const [stepHistory, setStepHistory] = useState<
    { time: number; taskId: string }[]
  >([]);
  const [manualInputs, setManualInputs] = useState<
    Record<
      string,
      {
        lag: number;
        virtualDeadline: number;
        eligible: boolean;
        runsNext: boolean;
      }
    >
  >({});
  const [errorMessage, setErrorMessage] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showSaveScoreModal, setShowSaveScoreModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("Gut gemacht!");
  const [timeNeeded, setTimeNeeded] = useState("00:00");
  const [score, setScore] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [reload, setReload] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [confirmedTaskId, setConfirmedTaskId] = useState<string | null>(null);

  



  const resetTrainer = () => {
    const newTasks = generateEEVDFTasks();
    const payload = { tasks: newTasks, userOrder: [], elapsedTime: 0 };
    const newToken = btoa(JSON.stringify(payload));
    navigate(`/scheduler/${newToken}`, { replace: true });

    setTasks(newTasks);
    setUserOrder([]);
    setElapsedTime(0);
    setTimerActive(true);
    setErrorMessage("");
    setManualInputs({});
    setScore(null);
    setStepHistory([]);
    setConfirmedTaskId(null);
    setHasStarted(false);
  };

  const generateNewTask = () => {
    resetTrainer();
    setSuccessMessage("Gut gemacht!");
  };

  const handleSaveScore = (scoreData: { name: string; points: number }) => {
    console.log("Score gespeichert:", scoreData);
    setReload((prev) => !prev);
  };

  const copyToken = () => {
    const payload = { tasks, userOrder, elapsedTime };
    const token = btoa(JSON.stringify(payload));
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
  const initialInputs: typeof manualInputs = {};
  tasks.forEach(task => {
    initialInputs[task.id] = {
      lag: task.lag,
      virtualDeadline: task.virtualDeadline,
      eligible: false,
      runsNext: false,
    };
  });
  setManualInputs(initialInputs);
}, [tasks]);


  const submitStep = () => {
    const remainingTasks = tasks.filter(t => !userOrder.includes(t.id));
    if (remainingTasks.length === 0) return;

    const selectedTaskId = Object.keys(manualInputs).find(
      taskId => manualInputs[taskId]?.runsNext && !userOrder.includes(taskId)
    );

    if (!selectedTaskId) {
      setErrorMessage("❌ Bitte markieren Sie einen Task als 'Runs Next'");
      setAttempts((a) => a + 1);
      return;
    }
    const updatedTasks = tasks.map(task => {
    const input = manualInputs[task.id];
    if (!input) return task;
    return {
      ...task,
      lag: input.lag ?? task.lag,
      virtualDeadline: input.virtualDeadline ?? task.virtualDeadline
    };
  });

    

    const selectedTask = updatedTasks.find(t => t.id === selectedTaskId);
    if (!selectedTask) return;

    const previousTask = tasks.find(t => t.id === selectedTaskId);
    if (!previousTask) return;
    const previousVD = userOrder.length > 0 
    ? updatedTasks.find(t => t.id === userOrder[userOrder.length - 1])?.virtualDeadline ?? 0
    : Math.max(...tasks.map(t => t.virtualDeadline));
  if (!verifyTaskValues(
    selectedTask,
    previousTask
  )) {
    setErrorMessage("❌ Lag oder Virtual Deadline des ausgeführten Tasks sind falsch");
    console.log(manualInputs["T2"].virtualDeadline)
    setAttempts((a) => a + 1);
    return;
  }

  if (!verifyNonExecutedTasks(
    tasks,
    selectedTaskId,
    previousTask.virtualDeadline
  )) {
    setErrorMessage("❌ Werte der nicht ausgeführten Tasks sind falsch");
    setAttempts((a) => a + 1);
    return;
  }



    let allCorrect = true;

    for (const task of remainingTasks) {
      const input = manualInputs[task.id] || {};
      console.log
      const expectedEligible = isTaskExecutable(task, remainingTasks);
      const isCorrectEligible = input.eligible===expectedEligible;
      console.log(isCorrectEligible);

      if (!isCorrectEligible) {
        allCorrect = false;
        break;
      }
    }

    if (!allCorrect) {
      setErrorMessage("❌ Zeitschritt falsch ausgefüllt.");
      setAttempts((a) => a + 1);
      return;
    }

    setErrorMessage("");
    const updatedOrder = [...userOrder, selectedTaskId];
    setUserOrder(updatedOrder);
    setStepHistory([...stepHistory, { time: elapsedTime, taskId: selectedTaskId }]);

    if (updatedOrder.length === tasks.length) {
      const finalScore = calculateScore(elapsedTime, attempts);
      setScore(finalScore);
      setTimeNeeded(formatTime(elapsedTime));
      setShowSuccessModal(true);
      setTimerActive(false);

      const payload = { tasks, userOrder: updatedOrder, elapsedTime };
      const newToken = btoa(JSON.stringify(payload));
      navigate(`/scheduler/${newToken}`, { replace: true });
    }

    

  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive) {
      interval = setInterval(() => {
        setElapsedTime((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  useEffect(() => {
    if (token) {
      try {
        const json = atob(token);
        const parsed = JSON.parse(json);
        if (Array.isArray(parsed.tasks)) {
          setTasks(parsed.tasks);
          setUserOrder(parsed.userOrder || []);
          setElapsedTime(parsed.elapsedTime || 0);
          setTimerActive(parsed.userOrder?.length !== parsed.tasks?.length);
          return;
        }
      } catch {
        setShowWarningModal(true);
      }
    }
    resetTrainer();
  }, [token]);

  const nextTask = tasks.find((t) => !userOrder.includes(t.id));

const correctNextTaskId = (() => {
  const remainingTasks = tasks.filter(t => !userOrder.includes(t.id));
  const eligibleTasks = remainingTasks.filter(t => t.lag > 0);
  if (eligibleTasks.length === 0) return null;

  const minVD = Math.min(...eligibleTasks.map(t => t.virtualDeadline));
  const tasksWithMinVD = eligibleTasks.filter(t => t.virtualDeadline === minVD);

  return tasksWithMinVD.reduce((prev, current) =>
    parseInt(prev.id.substring(1)) < parseInt(current.id.substring(1)) ? prev : current
  ).id;
})();

  return (
    <MainLayout
      headerProps={{ onReset: resetTrainer, onNewTask: generateNewTask, elapsedTime }}
    >
      <div className="scheduler-container">
        <h1 className="scheduler-header">Scheduler Trainer</h1>

        <table className="simplified-task-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Lag</th>
              <th>Virtual Deadline</th>
              <th>✅ Eligible</th>
              <th>🚀 Runs Next</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => {
               const isCompleted = userOrder.includes(task.id);
               const isCorrect = task.id === correctNextTaskId;

               const isFirstStep = userOrder.length === 0;
               const isAutoEligible = isFirstStep && !isCompleted && isCorrect;
               const isUserSelected = hasStarted && !isCompleted && task.id === confirmedTaskId;
               const isEligible = isAutoEligible || isUserSelected;

                const rowClass = [
                  isCompleted ? "completed" : "",
                  isEligible ? "eligible" : ""
                ].join(" ").trim();

              return (
                <tr key={task.id} className={rowClass || undefined}>
                  <td>{task.id}</td>
                  <td>
                    {!isCompleted && (
                      <input
                        type="number"
                        step="0.01"
                        value={manualInputs[task.id]?.lag ?? task.lag}
                        onChange={(e) =>
                          setManualInputs((prev) => ({
                            ...prev,
                            [task.id]: {
                              ...prev[task.id],
                              lag: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                      />
                    )}
                    {isCompleted && task.lag.toFixed(2)}
                  </td>
                  <td>
                    {!isCompleted && (
                      <input
                        type="number"
                        step="0.01"
                        value={manualInputs[task.id]?.virtualDeadline ?? task.virtualDeadline}
                        onChange={(e) =>
                          setManualInputs((prev) => ({
                            ...prev,
                            [task.id]: {
                              ...prev[task.id],
                              virtualDeadline: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                      />
                    )}
                    {isCompleted && task.virtualDeadline.toFixed(2)}
                  </td>
                  <td>
                    {!isCompleted && (
                      <input
                        type="checkbox"
                        checked={manualInputs[task.id]?.eligible ?? isEligible}
                        onChange={(e) =>
                          setManualInputs((prev) => ({
                            ...prev,
                            [task.id]: {
                              ...prev[task.id],
                              eligible: e.target.checked,
                            },
                          }))
                        }
                      />
                    )}
                  </td>
                  <td>
                    {!isCompleted && (
                      <input
                        type="checkbox"
                        checked={manualInputs[task.id]?.runsNext ?? false}
                        onChange={(e) => {

                          setHasStarted(true);
                          const newInputs = { ...manualInputs };
                          Object.keys(newInputs).forEach(id => {
                            if (newInputs[id]) {
                              newInputs[id].runsNext = false;
                            }
                          });
                         const isEligible = isTaskExecutable(task, tasks.filter(t => !userOrder.includes(t.id)));
  
                            newInputs[task.id] = {
                              ...(newInputs[task.id] || {}),
                              runsNext: e.target.checked,
                              eligible: newInputs[task.id]?.eligible ?? isEligible // Behalte bestehenden Wert oder setze korrekten
                            };
                            setManualInputs(newInputs);
                        }}
                      />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <button className="submit-button" onClick={submitStep}>
          ✅ Zeitschritt prüfen
        </button>

        {errorMessage && (
          <div className="scheduler-feedback wrong">{errorMessage}</div>
        )}

        {userOrder.length > 0 && (
          <div className="scheduler-sequence">
            <h3>Aktuelle Auswahl</h3>
            {userOrder.join(" → ")}
          </div>
        )}

        {/* Erfolgs-Modal */}
        <Modal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)}>
          <h2>🎉 Task Solved!</h2>
          <p>{successMessage}</p>
          <p>⏱️ Time needed: {timeNeeded}</p>
          {score !== null && <p>🏆 Score: {score}</p>}
          <div className="token-container">
            <button className="copy-button" onClick={copyToken}>
              {copied ? "✅ Copied!" : "📋 Copy Token"}
            </button>
          </div>
          <div className="modal-actions">
            <button onClick={resetTrainer}>🔁 Restart</button>
            <button onClick={generateNewTask}>➕ New Task</button>
            <button
              onClick={() => {
                setShowSuccessModal(false);
                setShowSaveScoreModal(true);
              }}
            >
              💾 Save Score
            </button>
          </div>
        </Modal>

        {/* Score speichern */}
        <Modal isOpen={showSaveScoreModal} onClose={() => setShowSaveScoreModal(false)}>
          <h2>Save Score</h2>
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button
            onClick={() => {
              if (name.trim() && score !== null) {
                handleSaveScore({ name, points: score });
                setShowSaveScoreModal(false);
              }
            }}
          >
            Save
          </button>
          <button onClick={() => setShowSaveScoreModal(false)}>Cancel</button>
        </Modal>

        {/* Ungültiger Token */}
        <Modal isOpen={showWarningModal} onClose={() => {
          setShowWarningModal(false);
          generateNewTask();
        }}>
          <h2>Invalid Token</h2>
          <p>Ein neuer Task wird generiert.</p>
          <button onClick={() => {
            setShowWarningModal(false);
            generateNewTask();
          }}>OK</button>
        </Modal>

        {userOrder.length === tasks.length && (
          <div className="leaderboard">
            <Leaderboard reloadTrigger={reload} table="scheduler" />
          </div>
        )}
      </div>
    </MainLayout>
  );
}
