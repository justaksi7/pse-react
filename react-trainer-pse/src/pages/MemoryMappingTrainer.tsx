import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { generateMemoryMappingTask, MemoryMappingTask, calculateScore } from "../trainer-business-logic/memoryMappingAlgorithm";
import { Leaderboard } from "../components/Leaderboard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SuccessModal } from "../components/SuccessModal";
import { useLeaderboard } from "../hooks/useLeaderboard";

export default function MemoryMappingTrainer() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState<MemoryMappingTask | null>(null);
  const [userMappings, setUserMappings] = useState<number[]>([]);
  const [feedback, setFeedback] = useState({ message: "", isCorrect: false });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [timeNeeded, setTimeNeeded] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [attempts, setAttempts] = useState(0);
  const [score, setScore] = useState<number | null>(null);

  const { leaderboardData, handleSaveScore, reload: leaderboardReload } = useLeaderboard("memory");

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
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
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

  if (!task) return <div>Loading...</div>;

  return (
    <MainLayout
      headerProps={{
        onReset: resetTask,
        onNewTask: generateNewTask,
        elapsedTime,
      }}
    >
      <Card className="w-full max-w-3xl mx-auto bg-white">
        <CardHeader>
          <CardTitle>Memory Mapping Trainer</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-2">Ordne die virtuellen Adressen den physischen Page-Frames korrekt zu.</p>
          <div className="flex gap-8 mb-4">
            <div>
              <span className="font-semibold">Page Size:</span> {task.pageSize}
            </div>
            <div>
              <span className="font-semibold">Frame Count:</span> {task.frameCount}
            </div>
          </div>
          <Separator className="mb-4" />
          <div className="overflow-x-auto">
            <table className="min-w-full border rounded-md mb-4">
              <thead>
                <tr className="bg-muted">
                  <th className="py-2 px-4 border-b text-left">Virtual Address</th>
                  <th className="py-2 px-4 border-b text-left">Frame Mapping</th>
                </tr>
              </thead>
              <tbody>
                {task.virtualAddresses.map((addr, i) => (
                  <tr key={i}>
                    <td className="py-2 px-4 border-b">{addr}</td>
                    <td className="py-2 px-4 border-b">
                      <Input
                        type="number"
                        value={userMappings[i]}
                        min={0}
                        max={task.frameCount - 1}
                        onChange={e => handleInputChange(i, parseInt(e.target.value) || 0)}
                        className="w-24"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button className="mb-2" onClick={handleSubmit}>Check Mappings</Button>
          {!showSuccessModal && feedback.message && (
            <div className={`mt-2 p-2 rounded ${feedback.isCorrect ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
              {feedback.message}
            </div>
          )}
        </CardContent>
      </Card>

      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        successMessage={successMessage}
        timeNeeded={timeNeeded}
        score={score}
        taskToken={task ? btoa(JSON.stringify(task)) : ""}
        onSaveScore={async (scoreData) => {
          await handleSaveScore(scoreData);
        }}
        onReset={() => {
          setShowSuccessModal(false);
          resetTask();
        }}
        onNewTask={() => {
          setShowSuccessModal(false);
          generateNewTask();
        }}
        showTokenShare={true}
        leaderboardData={leaderboardData}
      />

      {showWarningModal && (
        <>
          {alert("The provided token is not valid. A new one will be generated.")}
          {setShowWarningModal(false)}
          {generateNewTask()}
          {null}
        </>
      )}

      <Leaderboard reloadTrigger={leaderboardReload} table="memory" />
    </MainLayout>
  );
}