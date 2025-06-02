import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  generateEEVDFTasks,
  Task,
  updateTaskMetrics,
  isTaskExecutable,
} from "../utils/schedulerAlgorithm";
import { MainLayout } from "../layouts/MainLayout";
import "../assets/styles/MemoryMappingTrainer.css";

export default function SchedulerTrainer() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [userOrder, setUserOrder] = useState<string[]>([]);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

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

  const selectTask = (taskId: string) => {
    if (userOrder.includes(taskId)) return;

    const remainingTasks = tasks.filter((task) => !userOrder.includes(task.id));
    const valid = isTaskExecutable(remainingTasks, taskId);

    if (!valid) {
      setErrorMessage("Task nicht ausführbar - wähle einen anderen Task");
      return;
    }

    setErrorMessage(""); // Fehlermeldung zurücksetzen bei korrekter Auswahl
    const updatedOrder = [...userOrder, taskId];
    setUserOrder(updatedOrder);
    const updatedTasks = tasks.map((task) =>
      updatedOrder.includes(task.id) ? task : updateTaskMetrics(task)
    );
    setTasks(updatedTasks);

    if (updatedOrder.length === tasks.length) {
      setTimerActive(false);
      const payload = { tasks, userOrder: updatedOrder, elapsedTime };
      const newToken = btoa(JSON.stringify(payload));
      navigate(`/scheduler/${newToken}`, { replace: true });
    }
  };

  const copyToken = () => {
    const payload = { tasks, userOrder, elapsedTime };
    const token = btoa(JSON.stringify(payload));
    navigator.clipboard.writeText(token);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <MainLayout headerProps={{ 
      onReset: resetTrainer,
      onNewTask: resetTrainer,
      elapsedTime: elapsedTime 
    }}>
      <div className="memory-mapping">
        <table className="mapping-table">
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
                className={userOrder.includes(task.id) ? "selected-row" : ""}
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
          <p className="error-message">{errorMessage}</p>
        )}

        {userOrder.length > 0 && userOrder.length < tasks.length && (
          <div className="feedback">
            <strong>Aktuelle Auswahl:</strong> {userOrder.join(" → ")}
          </div>
        )}

        {userOrder.length === tasks.length && (
          <div className="feedback correct solved-container">
            <div className="solved-message">
              <div className="solved-title">Task Solved!</div>
              <div className="solved-subtitle">Alle Prozesse in korrekter Reihenfolge ausgewählt</div>
              <div className="solved-time">Benötigte Zeit: {formatTime(elapsedTime)}</div>
            </div>
            <div className="solved-actions">
              <button onClick={copyToken} className="copy-button">
                Token kopieren
              </button>
              <button onClick={resetTrainer} className="new-task-button">
                Neuer Task
              </button>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}