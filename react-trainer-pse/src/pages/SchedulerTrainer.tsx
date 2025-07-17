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
  isTaskEligible
} from "../trainer-business-logic/schedulerAlgorithm";

import { MainLayout } from "../layouts/MainLayout";
import Modal from "../components/Modal";
import { Leaderboard } from "../components/Leaderboard";
import { GanttChart } from "../components/GanttChart";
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

export default function SchedulerTrainer() {
  const { token } = useParams();
  const navigate = useNavigate();
  const initialPayloadRef = useRef<{ tasks: Task[]; userOrder: string[]; elapsedTime: number } | null>(null);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [userOrder, setUserOrder] = useState<string[]>([]);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(true);
  const [stepHistory, setStepHistory] = useState<{ time: number; taskId: string }[]>([]);
  const [manualInputs, setManualInputs] = useState<Record<string, { lag: number; virtualDeadline: number; eligible: boolean; runsNext: boolean }>>({});
  const [errorMessage, setErrorMessage] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("Gut gemacht!");
  const [timeNeeded, setTimeNeeded] = useState("00:00");
  const [score, setScore] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number>(0);
  const [reload, setReload] = useState(false);
  const [correctStepsInRow, setCorrectStepsInRow] = useState(0);
   const [totalSteps, setTotalSteps] = useState(0);


  useEffect(() => {
    if (timerActive) {
      const interval = setInterval(() => setElapsedTime(t => t + 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timerActive]);

  const resetAllInputs = () => {
    const newInputs = { ...manualInputs };
    tasks.forEach(task => {
      newInputs[task.id] = {
        lag: task.lag,
        virtualDeadline: task.virtualDeadline,
        eligible: false,
        runsNext: false,
      };
    });
    setManualInputs(newInputs);
    setErrorMessage("");
  };

  const resetTrainer = () => {
    const payload = initialPayloadRef.current;
    if (!payload) return generateNewTask();

    setTasks(payload.tasks);
    setUserOrder([]);
    setElapsedTime(0);
    setTimerActive(true);
    setErrorMessage("");
    setScore(null);
    setStepHistory([]);
    setCorrectStepsInRow(0);
    setAttempts(0);
    setTotalSteps(0);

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
    navigate(`/scheduler/${btoa(JSON.stringify(payload))}`, { replace: true });
    setTasks(newTasks);
    setUserOrder([]);
    setElapsedTime(0);
    setTimerActive(true);
    setManualInputs({});
    setScore(null);
    setStepHistory([]);
    setSuccessMessage("Herzlichen Glückwunsch! Sie haben 5 korrekte Zeitschritte in Folge abgeschlossen.");
    setAttempts(0);
    setCorrectStepsInRow(0);
    setTotalSteps(0);
  };

  const handleSaveScore = (scoreData: { name: string; points: number }) => {
    console.log("Score gespeichert:", scoreData);
    setReload(prev => !prev);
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
 const previousTasks = tasks.map(task => ({...task}));

    const selectedTaskId = Object.keys(manualInputs).find(id => manualInputs[id]?.runsNext);
    if (!selectedTaskId) return setErrorMessage("❌ Bitte markieren Sie einen Task als 'Runs Next'");

    const updatedTasks = tasks.map(task => {
      const input = manualInputs[task.id];
      return input ? { ...task, lag: input.lag, virtualDeadline: input.virtualDeadline } : task;
    });

    const selectedTask = updatedTasks.find(t => t.id === selectedTaskId);
    const previousTask = tasks.find(t => t.id === selectedTaskId);
    if (!selectedTask || !previousTask) return;

    if (!verifyTaskValues(selectedTask, previousTask)) {
      setErrorMessage("❌ Lag oder Virtual Deadline des ausgeführten Tasks sind falsch");
     setAttempts((prev) => prev + 1);
      return;
    }

    if (!verifyNonExecutedTasks(updatedTasks, selectedTaskId, tasks)) {
      setErrorMessage("❌ Werte der nicht ausgeführten Tasks sind falsch");
      setAttempts((prev) => prev + 1);
      return;
    }

    for (const task of previousTasks) {
      const input = manualInputs[task.id];
      const current = tasks.find(t => t.id === task.id);
      if(current){
      if ((input?.eligible ?? false) !== isTaskEligible(current) &&
          (input?.runsNext ?? false) !== isTaskExecutable(task, previousTasks)) {
        setErrorMessage("❌ Eingaben für Eligible oder Runs Next sind nicht korrekt");
        setCorrectStepsInRow(0);
        setAttempts((prev) => prev + 1);
        setTotalSteps((prev)=> prev+1);
        return;
      }
    }
    }

    setErrorMessage("");
    const updatedOrder = [...userOrder, selectedTaskId];
    setUserOrder(updatedOrder);
    setTasks(updatedTasks);
    setStepHistory([...stepHistory, { time: elapsedTime, taskId: selectedTaskId }]);

    const newCorrectSteps = correctStepsInRow + 1;
    setCorrectStepsInRow(newCorrectSteps);


    if (newCorrectSteps >= 5) {
      const finalScore = calculateScore(elapsedTime, attempts);
      setScore(finalScore);
      setTimeNeeded(formatTime(elapsedTime));
     const durchschnittZeit = (elapsedTime / updatedOrder.length).toFixed(2);

  setSuccessMessage(
    `🎉 Gut gemacht!\n\n✅ 5 korrekte Zeitschritte in Folge!\n` +
    `🕒 Gesamtzeit: ${formatTime(elapsedTime)}\n` +
    `⏱️ Ø Zeit pro Zeitschritt: ${durchschnittZeit} Sekunden\n` 
  );
      setTimerActive(false);
      setShowSuccessModal(true);
    }
  };

  useEffect(() => {
    if (!token) return resetTrainer();

    try {
      const parsed = JSON.parse(atob(token));
      const valid = Array.isArray(parsed.tasks) && parsed.tasks.every((t: any) => t.id && t.lag != null);
      if (!valid) throw new Error();

      setTasks(parsed.tasks);
      setUserOrder(parsed.userOrder || []);
      setElapsedTime(parsed.elapsedTime || 0);
      setTimerActive((parsed.userOrder?.length || 0) < parsed.tasks.length);
    } catch {
      setShowWarningModal(true);
    }
  }, [token]);

  const task = tasks.find(t => t.id === userOrder[userOrder.length - 1]) || tasks[0];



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
      <TableHead className="text-center">Timeslice</TableHead>
       <TableHead className="text-center">Exceeded</TableHead>
      

    </TableRow>
  </TableHeader>
  <TableBody>
    {tasks.map((task) => {
      const isCorrect = task.id === correctNextTaskId;
      const isFirstStep = userOrder.length === 0;
      const isAutoEligible = isFirstStep && isCorrect;
      const isEligible = isAutoEligible || false;

     const rowClass = `even:bg-white odd:bg-gray-50 ${isEligible ? "!bg-green-50" : ""}`;
 
      return (
        <TableRow key={task.id} className={rowClass}>
          <TableCell>{task.id}</TableCell>
          <TableCell>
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
            
          </TableCell>
          <TableCell>
           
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

          </TableCell>
          <TableCell className="text-center">
          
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
  
          </TableCell>
          <TableCell className="text-center">
              <input
                type="checkbox"
                checked={manualInputs[task.id]?.runsNext ?? false}
                onChange={(e) => {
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
          </TableCell >
          <TableCell className="text-center">
           {task.timeslice.toFixed(2)}

          </TableCell>
          <TableCell className="text-center">
           {task.exceeded.toFixed(2)}

          </TableCell>
        
        </TableRow>
      );
    })}
  </TableBody>
</Table>

      <CardFooter className="flex flex-col gap-4">
        <Button onClick={submitStep}>✅ Zeitschritt prüfen</Button>
     <Button variant="outline" onClick={resetAllInputs}>
  Alle Eingaben zurücksetzen
</Button>
  

        {errorMessage && (
          <div className="text-red-600 font-medium">{errorMessage}</div>
        )}

        {userOrder.length > 0 && (
          <div className="text-sm text-muted-foreground">

      <strong>Korrekte Schritte in Folge:</strong> {correctStepsInRow}/5
          </div>
        )}
      </CardFooter>
    </Card>

    <SuccessModal
  isOpen={showSuccessModal}
  onClose={() => setShowSuccessModal(false)}
  onReset={resetTrainer} 
  onNewTask={generateNewTask}
  successMessage={successMessage}
  timeNeeded={timeNeeded}
  score={score}
  taskToken={task ? btoa(JSON.stringify(task)) : undefined}
  onSaveScore={async (scoreData) => {
    await handleSaveScore(scoreData);
  }}
  showTokenShare={true}
  leaderboardData={[]} 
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
