import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { SuccessModal } from "../components/SuccessModal";
import {
  generateEEVDFTasks,
  isTaskExecutable,
  verifyTaskValues,
  verifyNonExecutedTasks,
  Task,
  calculateScore,
} from "../trainer-business-logic/schedulerAlgorithm";
import { MainLayout } from "../layouts/MainLayout";
import "../assets/styles/SchedulerTrainer.css";
import Modal from "../components/Modal";
import { Leaderboard } from "../components/Leaderboard";
import "../assets/styles/Modal.css";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
};
function GanttChart({
  stepHistory,
  tasks,
}: {
  stepHistory: { time: number; taskId: string }[];
  tasks: Task[];
}) {
  const rowHeight = 30;
  const stepWidth = 20; // Feste Breite für jeden Schritt

  const maxStep = Math.max(...stepHistory.map((s) => s.time), 0);
  const chartWidth = (maxStep + 1) * stepWidth;

  const colors = [
    "#f87171", "#60a5fa", "#34d399", "#fbbf24", "#a78bfa", "#fb923c",
  ];

  const taskColorMap = tasks.reduce<Record<string, string>>((acc, task, idx) => {
    acc[task.id] = colors[idx % colors.length];
    return acc;
  }, {});

  return (
    <div style={{ fontFamily: "monospace", marginTop: 20 }}>
      <h3>Gantt Chart </h3>

      <div style={{ display: "flex" }}>
        {/* Y-Achse (Task Labels) */}
        <div
          style={{
            width: 60,
            paddingRight: 8,
            borderRight: "1px solid #aaa",
            boxSizing: "border-box",
          }}
        >
          {tasks.map((task) => (
            <div
              key={task.id}
              style={{
                height: rowHeight,
                lineHeight: `${rowHeight}px`,
                borderBottom: "1px solid #eee",
                fontWeight: "bold",
              }}
            >
              {task.id}
            </div>
          ))}
        </div>

        {/* Gantt-Bereich */}
        <div style={{ width: chartWidth }}>
          {tasks.map((task) => {
            const steps = stepHistory
              .filter((s) => s.taskId === task.id)
              .map((s) => s.time);

            return (
              <div
                key={task.id}
                style={{
                  position: "relative",
                  height: rowHeight,
                  borderBottom: "1px solid #eee",
                }}
              >
                {steps.map((step) => (
                  <div
                    key={step}
                    title={`Task ${task.id} bei Schritt ${step}`}
                    style={{
                      position: "absolute",
                      left: step * stepWidth,
                      top: 2,
                      width: stepWidth - 2,
                      height: rowHeight - 4,
                      backgroundColor: taskColorMap[task.id],
                      borderRadius: 2,
                      boxSizing: "border-box",
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}





export default function SchedulerTrainer() {
  const { token } = useParams();
  
const initialPayloadRef = useRef<{ tasks: Task[]; userOrder: string[]; elapsedTime: number } | null>(null);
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
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("Gut gemacht!");
  const [timeNeeded, setTimeNeeded] = useState("00:00");
  const [score, setScore] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number>(0);
  const [reload, setReload] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [confirmedTaskId, setConfirmedTaskId] = useState<string | null>(null);

  


  //const { leaderboardData, handlesaveScore, reload } = useLeaderboard("scheduler");

  // Beispiel für aktuellen Task (hier der letzte Task in userOrder als Demo)
  const task = tasks.find(t => t.id === userOrder[userOrder.length - 1]) || tasks[0] || null;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive]);




const resetTrainer = () => {
  if (!initialPayloadRef.current) {
    generateNewTask();
    return;
  }

  const payload = initialPayloadRef.current;

  setTasks(payload.tasks);
  setUserOrder([]);
  setElapsedTime(0);
  setTimerActive(true);
  setErrorMessage("");
  setScore(null);
  setStepHistory([]);
  setConfirmedTaskId(null);
  setHasStarted(false);

  // manualInputs direkt initialisieren
  const initialInputs: typeof manualInputs = {};
  payload.tasks.forEach(task => {
    initialInputs[task.id] = {
      lag: task.lag,
      virtualDeadline: task.virtualDeadline,
      eligible: false,
      runsNext: false,
    };
  });
  setManualInputs(initialInputs);
};





  const generateNewTask = () => {
   const newTasks = generateEEVDFTasks();
    const payload = { tasks: newTasks, userOrder: [], elapsedTime: 0 };
    initialPayloadRef.current = payload; 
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
    setSuccessMessage("Gut gemacht!");
  };

  const handleSaveScore = (scoreData: { name: string; points: number }) => {
    console.log("Score gespeichert:", scoreData);
    setReload((prev) => !prev);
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
    <MainLayout headerProps={{ onReset: resetTrainer, onNewTask: generateNewTask, elapsedTime }}>
  <div className="flex flex-col items-center gap-6 p-4">
    <Card className="w-full max-w-5xl shadow-md">
      <CardHeader>
        <CardTitle className="text-xl">EEVDF Scheduler Trainer</CardTitle>
      </CardHeader>

     <Table>
  <TableHeader>
    <TableRow>
      <TableHead>ID</TableHead>
      <TableHead>Lag</TableHead>
      <TableHead>Virtual Deadline</TableHead>
      <TableHead className="text-center">✅ Eligible</TableHead>
      <TableHead className="text-center">🚀 Runs Next</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {tasks.map((task) => {
      const isCompleted = userOrder.includes(task.id);
      const isCorrect = task.id === correctNextTaskId;
      const isFirstStep = userOrder.length === 0;
      const isAutoEligible = isFirstStep && !isCompleted && isCorrect;
      const isUserSelected = hasStarted && !isCompleted && task.id === confirmedTaskId;
      const isEligible = isAutoEligible || isUserSelected;

      const rowClass = isCompleted
        ? "bg-muted"
        : isEligible
        ? "bg-green-50"
        : "";

      return (
        <TableRow key={task.id} className={rowClass}>
          <TableCell>{task.id}</TableCell>
          <TableCell>
            {!isCompleted ? (
              <input
                type="number"
                step="1"
                className="w-full border rounded p-1"
                value={manualInputs[task.id]?.lag ?? task.lag}
                onChange={(e) =>
                  setManualInputs((prev) => ({
                    ...prev,
                    [task.id]: {
                      ...prev[task.id],
                      lag: parseFloat(e.target.value)
                    },
                  }))
                }
              />
            ) : (
              task.lag.toFixed(2)
            )}
          </TableCell>
          <TableCell>
            {!isCompleted ? (
              <input
                type="number"
                step="1"
                className="w-full border rounded p-1"
                value={manualInputs[task.id]?.virtualDeadline ?? task.virtualDeadline}
                onChange={(e) =>
                  setManualInputs((prev) => ({
                    ...prev,
                    [task.id]: {
                      ...prev[task.id],
                      virtualDeadline: parseFloat(e.target.value) 
                    },
                  }))
                }
              />
            ) : (
              task.virtualDeadline.toFixed(2)
            )}
          </TableCell>
          <TableCell className="text-center">
            {!isCompleted && (
              <input
                type="checkbox"
                checked={manualInputs[task.id]?.eligible ?? false}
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
          </TableCell>
          <TableCell className="text-center">
            {!isCompleted && (
              <input
                type="checkbox"
                checked={manualInputs[task.id]?.runsNext ?? false}
                onChange={(e) => {
                  setHasStarted(true);
                  const newInputs = { ...manualInputs };
                  Object.keys(newInputs).forEach((id) => {
                    if (newInputs[id]) newInputs[id].runsNext = false;
                  });

                  const isEligible = isTaskExecutable(
                    task,
                    tasks.filter((t) => !userOrder.includes(t.id))
                  );

                  newInputs[task.id] = {
                    ...(newInputs[task.id] || {}),
                    runsNext: e.target.checked,
                    eligible: newInputs[task.id]?.eligible ?? isEligible,
                  };
                  setManualInputs(newInputs);
                }}
              />
            )}
          </TableCell>
        </TableRow>
      );
    })}
  </TableBody>
</Table>

      <CardFooter className="flex flex-col gap-4">
        <Button onClick={submitStep}>✅ Zeitschritt prüfen</Button>

        {errorMessage && (
          <div className="text-red-600 font-medium">{errorMessage}</div>
        )}

        {userOrder.length > 0 && (
          <div className="text-sm text-muted-foreground">
            <strong>Aktuelle Auswahl:</strong> {userOrder.join(" → ")}
          </div>
        )}
      </CardFooter>
    </Card>

    <SuccessModal
  isOpen={showSuccessModal}
  onClose={() => setShowSuccessModal(false)}
  onReset={resetTrainer}  // Ich nehme an, du meinst resetTrainer, nicht resetTask
  onNewTask={generateNewTask}
  successMessage={successMessage}
  timeNeeded={timeNeeded}
  score={score}
  taskToken={task ? btoa(JSON.stringify(task)) : undefined}
  onSaveScore={async (scoreData) => {
    await handleSaveScore(scoreData);
  }}
  showTokenShare={true}
  leaderboardData={[]} // Falls du leaderboardData nicht hast, hier ein leerer Array als Platzhalter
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
         <GanttChart stepHistory={stepHistory} tasks={tasks} />

        <Card className="w-full max-w-5xl mt-4">
      <CardHeader>
        <CardTitle>🏆 Leaderboard</CardTitle>
      </CardHeader>
      <CardContent>
        <Leaderboard reloadTrigger={reload} table="scheduler" />
      </CardContent>
    </Card>
      </div>
    </MainLayout>
  );
}
