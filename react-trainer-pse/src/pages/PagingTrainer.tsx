import { useCallback, useEffect, useState } from "react";
import "../assets/styles/PagingTrainer.css";
import { MainLayout } from "../layouts/MainLayout";
import { validateFIFO, validateNRU, calculateNRUClass, generateAccessSequence, calculateScore } from "../trainer-business-logic/pagingAlgorithms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { useParams, useNavigate } from "react-router-dom";
import { useLeaderboard } from "../hooks/useLeaderboard";

import { SuccessModal } from "../components/SuccessModal";  
import { Leaderboard } from "../components/Leaderboard";

const PageCard = ({ page }: { page: number }) => (
  <div
    className="page-card cursor-move hover:scale-105 transition-transform duration-150 border rounded px-3 py-2 text-center bg-background shadow-sm"
    draggable
    onDragStart={(e) => e.dataTransfer.setData("text/plain", String(page))}
  >
    {page}
  </div>
);

export default function PagingTrainer() {

  type FrameMeta = {
    page: number | null;
    R: boolean;
    M: boolean;
  };
  type Access = { page: number; write: boolean };
  type AccessSequence = Access[]

  const { token } = useParams();
  const navigate = useNavigate();

  const [frameCount, setFrameCount] = useState(4);
  const [accessSequence, setAccessSequence] = useState<AccessSequence>([]);
  const [mode, setMode] = useState<"FIFO" | "NRU" | null>(null);
  const [loadedFromToken, setLoadedFromToken] = useState(false);

  const [tableData, setTableData] = useState<(number | null)[][]>([]);
  const [errorTable, setErrorTable] = useState<boolean[][]>([]);

  const [fifoStep, setFifoStep] = useState(0);
  const [fifoSolution, setFifoSolution] = useState<(number | null)[][] | null>(null);
  const [fifoStepCorrect, setFifoStepCorrect] = useState(false);
  const [fifoInputMade, setFifoInputMade] = useState(false);
  const [checkingFifo, setCheckingFifo] = useState(false);
  const [fifoMessage, setFifoMessage] = useState<string | null>(null);

  // NRU State
  const [step, setStep] = useState(0);
  const [userHistory, setUserHistory] = useState<FrameMeta[][]>([]);
  const [solution, setSolution] = useState<ReturnType<typeof validateNRU> | null>(null);
  const [feedback, setFeedback] = useState<string[]>([]);
  const [nruInputMade, setNruInputMade] = useState(false);
  const [nruStepCorrect, setNruStepCorrect] = useState(false);
  

  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [timeNeeded, setTimeNeeded] = useState("");
  const [taskToken, setTaskToken] = useState<string | null>(null);
  const { leaderboardData, handleSaveScore, reload } = useLeaderboard("paging");
  
  const decodeToken = (rawToken: string) => {
    try {
      const decoded = atob(rawToken);
      const parsed = JSON.parse(decoded);
      return parsed;
    } catch {
      toast.error("Ungültiger Token in der URL.");
      return null;
    }
  };

  const generateToken = (data: {
    accessSequence: AccessSequence;
    frameCount: number;
    mode: "FIFO" | "NRU";
  }) => {
    return btoa(JSON.stringify(data));
  };


  const resetTrainer = useCallback(
    (initialData?: { accessSequence: AccessSequence; frameCount: number; mode: "FIFO" | "NRU" }) => {
      const actualFrameCount = initialData?.frameCount ?? frameCount;
      const sequence = initialData?.accessSequence ?? generateAccessSequence(10, 10);
      const selectedMode = initialData?.mode ?? mode;

      const pageOnlySequence = sequence.map((s) => s.page);
      setAccessSequence(sequence);
      setFrameCount(actualFrameCount);

      if (selectedMode === "NRU") {
        const initialFrames: FrameMeta[] = Array.from({ length: actualFrameCount }, () => ({
          page: Math.floor(Math.random() * 10),
          R: Math.random() < 0.5,
          M: Math.random() < 0.5,
        }));

        const history: FrameMeta[][] = [
          initialFrames.map((f) => ({ ...f })),
          ...Array.from({ length: 10 }, () =>
            Array.from({ length: actualFrameCount }, () => ({ page: null, R: false, M: false }))
          ),
        ];

        setUserHistory(history);
        setSolution(validateNRU(sequence, actualFrameCount, initialFrames));
        setStep(0);
      } else if (selectedMode === "FIFO") {
        const empty = Array.from({ length: actualFrameCount }, () =>
          Array.from({ length: 10 }, () => null)
        );
        setTableData(empty);
        setErrorTable(empty.map((row) => row.map(() => false)));
        const solution = validateFIFO(pageOnlySequence, actualFrameCount);
        setFifoSolution(solution.expected);
        setFifoStep(0);
        setFifoStepCorrect(false);
      }

      setStartTime(Date.now());
      setElapsedTime(0);
      setScore(null);
      setShowSuccessModal(false);
      setLoadedFromToken(true);
    },
    [frameCount, mode]
  );

 const handleSuccess = () => {
    const calculatedScore = calculateScore(elapsedTime, 0);
    setScore(calculatedScore);
    setSuccessMessage("Task solved correctly!");
    setTimeNeeded(`${Math.floor(elapsedTime / 60)}:${elapsedTime % 60}`);

    const token = generateToken({ accessSequence, frameCount, mode: mode! });
    setTaskToken(token);

    navigate(`/paging/${token}`, { replace: true });
    setShowSuccessModal(true);
  };

  useEffect(() => {
    if (!loadedFromToken && token) {
      const data = decodeToken(token);
      if (data && data.mode && data.accessSequence && data.frameCount) {
        setMode(data.mode);
        resetTrainer({
          accessSequence: data.accessSequence,
          frameCount: data.frameCount,
          mode: data.mode,
        });
      }
    }
  }, [token, loadedFromToken, resetTrainer]);

  // Timer setup: when task starts
  useEffect(() => {
    if (startTime) {
      const interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [startTime]);
  

  useEffect(() => {
    if (mode && !token) {
      resetTrainer();
    }
  }, [mode, resetTrainer, token]);

  useEffect(() => {
    // Prüfe, ob in der aktuellen Spalte (fifoStep) mindestens ein Wert eingegeben wurde
    const inputMade = tableData.some(row => row[fifoStep] !== null && row[fifoStep] !== undefined);
    setFifoInputMade(inputMade);
  }, [fifoStep, tableData]);

  useEffect(() => {
    setFifoMessage(null);
    setFifoStepCorrect(false);
  }, [fifoStep]);

  useEffect(() => {
    if (mode === "NRU" && step > 0) {
      const inputMade = userHistory[step]?.some(f => f.page !== null);
      setNruInputMade(!!inputMade);
    } else {
      setNruInputMade(false);
    }
  }, [userHistory, step, mode]);
  

  const validateStep = () => {
    if (!solution || step === 0) return;
    const expected = solution.metaHistory?.[step - 1] || [];
    const actual = userHistory[step] || [];
    let allCorrect = true;
  
    for (let i = 0; i < frameCount; i++) {
      const e = expected[i];
      const a = actual[i];
      if (e.page !== a.page || e.R !== a.R || e.M !== a.M) {
        allCorrect = false;
        break;
      }
    }
    if (allCorrect) {
      setFeedback(["✅ Richtig! Du kannst zum nächsten Schritt."]);
      if (step === 10) {
        handleSuccess();
      }
    } else {
      setFeedback(["❌ Antwort ist falsch. Bitte überprüfe deine Eingaben."]);
    }
    setNruStepCorrect(allCorrect);
  };

  const checkCurrentFifoStep = async () => {
    if (!fifoSolution) return;
  
    setCheckingFifo(true);
    setFifoMessage(null); 
  
    await new Promise(res => setTimeout(res, 500));
  
    const correctCol = fifoSolution.map(row => row[fifoStep]);
    const userCol = tableData.map(row => row[fifoStep]);
    const newErrorTable = [...errorTable];
    const errors: string[] = [];
  
    let allCorrect = true;
  
    for (let i = 0; i < frameCount; i++) {
      const isCorrect = userCol[i] === correctCol[i];
      newErrorTable[i][fifoStep] = !isCorrect;
      if (!isCorrect) {
        errors.push(`Frame ${i + 1}: erwartet ${correctCol[i]}, aber ${userCol[i]} eingegeben.`);
        allCorrect = false;
      }
    }
  
    setErrorTable(newErrorTable);
    setFifoStepCorrect(allCorrect);
  
    if (allCorrect) {
      setFifoMessage("✅ Richtig! Du kannst zum nächsten Schritt.");
      if (fifoStep === 9) {
        handleSuccess();
      }
    } else {
      setFifoMessage("❌ Antwort ist falsch. Bitte überprüfe deine Eingaben.");
    }
  
    setCheckingFifo(false);
  };

  const updateFrame = <K extends keyof FrameMeta>(
    frameIdx: number,
    field: K,
    value: FrameMeta[K]
  ) => {
    setUserHistory((prev) => {
      const updated = [...prev];
      const stepData = [...updated[step]];
      const frame = { ...stepData[frameIdx], [field]: value };
      stepData[frameIdx] = frame;
      updated[step] = stepData;
      return updated;
    });
  };

  const currentFrames = mode === "NRU" ? userHistory[step] || [] : [];
  const isInitialStep = step === 0;
  const currentAccess = accessSequence[step - 1] as Access;


  const handleModeSelection = (m: string) => {
    if (m === "FIFO" || m === "NRU") {
      setMode(m as "FIFO" | "NRU");
    } else {
      toast.warning(`Der Modus "${m}" ist noch nicht implementiert.`);
    }
  };

  
  

  return (
    <MainLayout
      headerProps={{ onReset: resetTrainer, onNewTask: resetTrainer, elapsedTime: elapsedTime, }}
    >
      <div className="paging-trainer">
        <h1 className="title">Paging Trainer</h1>
        <p className="description">Wähle einen Modus und bearbeite die Schritte.</p>

        <div className="button-group">
          {['FIFO', 'Second Chance', 'NRU', 'LRU'].map((m) => (
            <Button
              key={m}
              variant={mode === m ? "default" : "outline"}
              onClick={() => handleModeSelection(m)}
              className="mr-2"
            >
              {m}
            </Button>
          ))}
        </div>
        
        {mode && (
          <div className="layout-split">
            <div className="layout-left space-y-2">
              <Card className="p-2">
                <CardHeader className="py-0.5 px-1">
                  <CardTitle className="text-base">Konfiguration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-0.5 px-1 py-0.5 text-sm">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="frameCount" className="text-sm">Anzahl Frames:</Label>
                    <select
                      id="frameCount"
                      value={frameCount}
                      onChange={(e) => setFrameCount(Number(e.target.value))}
                      className="border px-1 py-0.5 rounded text-sm"
                    >
                      {[3, 4, 5, 6].map((count) => (
                        <option key={count} value={count}>{count}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <Label className="text-sm">Zugriffssequenz:</Label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {accessSequence.map((item, idx) => {
                        const isActive =
                          mode === "NRU"
                            ? idx + 1 === step
                            : mode === "FIFO"
                            ? idx === fifoStep
                            : false;
                          const label = `${item.page}${mode === "NRU" ? (item.write ? "W" : "R") : ""}`;
                        return (
                          <div
                            key={idx}
                            className={`w-8 h-8 flex items-center justify-center rounded border text-xs font-medium ${
                              isActive ? "bg-primary text-white" : "bg-muted"
                            }`}
                          >
                            {label}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="p-1">
                <CardHeader className="py-1 px-2">
                  <CardTitle className="text-base">Seiten</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 px-2 py-1">
                  <div className="grid grid-cols-5 gap-1">
                    {Array.from({ length: 10 }, (_, i) => (
                      <PageCard key={i} page={i} />
                    ))}
                  </div>
                  <Separator />
                  <p className="info-hint">
                    📌 <strong>Hinweis:</strong> Ziehe eine Seite auf ein Frame-Feld, um sie einzufügen. Klicke erneut, um sie zu entfernen.
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="layout-right">
            {mode === "FIFO" && (
                <Card className="w-full mt-4">
                  <CardHeader>
                    <CardTitle>
                      Seitentabelle (FIFO – Schritt {fifoStep + 1} von {accessSequence.length})
                    </CardTitle>
                  </CardHeader>

                  <CardContent>
                    <table className="w-full text-sm">
                      <thead>
                        <tr>
                          <th className="text-left">Frame</th>
                          {fifoStep > 0 && (
                            <th className="text-left">🔙 Vorheriger Zustand (Schritt {fifoStep})</th>
                          )}
                          <th className="text-left">✏️ Aktueller Zustand (Schritt {fifoStep + 1})</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tableData.map((row, rowIdx) => (
                          <tr key={rowIdx}>
                            <td>#{rowIdx + 1}</td>

                            {fifoStep > 0 && (
                              <td>
                                <Input
                                  type="text"
                                  readOnly
                                  value={row[fifoStep - 1] ?? "-"}
                                  className="readonly"
                                />
                              </td>
                            )}

                            <td
                              onClick={() => {
                                setTableData(prev => {
                                  const updated = [...prev];
                                  updated[rowIdx] = [...updated[rowIdx]];
                                  updated[rowIdx][fifoStep] = null;
                                  return updated;
                                });
                              }}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                const droppedPage = parseInt(e.dataTransfer.getData("text/plain"), 10);
                                if (!isNaN(droppedPage)) {
                                  setTableData(prev => {
                                    const updated = [...prev];
                                    updated[rowIdx] = [...updated[rowIdx]];
                                    updated[rowIdx][fifoStep] = droppedPage;
                                    return updated;
                                  });
                                  setFifoMessage(null);
                                  setFifoStepCorrect(false);
                                }
                              }}
                              className={`drop-zone border px-2 py-1 rounded cursor-pointer transition-all duration-100 hover:ring-2 hover:ring-accent ${
                                errorTable[rowIdx]?.[fifoStep] ? "bg-red-100 border-red-500" : ""
                              }`}
                              
                            >
                              {tableData[rowIdx]?.[fifoStep] ?? "🡇"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CardContent>
                  <CardFooter className="flex flex-col items-start gap-3">
                    <div className="flex gap-4">
                      <Button
                        onClick={checkCurrentFifoStep}
                        disabled={!fifoInputMade || checkingFifo}
                      >
                        {checkingFifo ? "Prüfe..." : "✅ Überprüfen"}
                      </Button>

                      <Button
                        variant="outline"
                        onClick={() => {
                          if (fifoStepCorrect) {
                            setFifoStep((s) => Math.min(accessSequence.length - 1, s + 1));
                            setFifoStepCorrect(false);
                          } else {
                            toast.error("Bitte zuerst den aktuellen Schritt korrekt lösen.");
                          }
                        }}
                      >
                        ➡️ Weiter
                      </Button>
                    </div>

                    {fifoMessage && (
                      <p className={fifoStepCorrect ? "text-green-600" : "text-red-600"}>
                        {fifoMessage}
                      </p>
                    )}
                  </CardFooter>
                </Card>
              )}

              
              {mode === "NRU" && (
                <Card className="mt-0 mb-0">
                  <CardHeader>
                  <CardTitle>
                    NRU – Schritt {step}{" "}
                    {step > 0 && currentAccess && (
                      <>
                        (Zugriff: Seite {currentAccess.page}, {currentAccess.write ? "Write" : "Read"})
                      </>
                    )}
                  </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                     {/* Hinweis zum Umgang mit R- und M-Bits */}
                      <div className="text-sm text-gray-800 mt-0.2 mb-0.2">
                        <ul className="list-disc pl-1">
                          <p> Wenn eine Seite ersetzt werden muss, wähle immer die Seite mit der <strong>niedrigsten Klasse</strong>. Die Klassen basieren auf den R- und M-Bits:</p>
                          <strong>Lesezugriff:</strong> Setze nur das R-Bit (Read). M-Bit bleibt unverändert.<br></br>
                          <strong>Schreibzugriff:</strong> Setze sowohl das R-Bit als auch das M-Bit (Modified), unabhängig von den aktuellen Werten im Speicher.
                        </ul>
                      </div>
                    {/* Hinweis bei R-Bit-Reset */}
                    {step > 1 && step % 4 === 1 && (
                      <p className="text-yellow-600 text-sm">
                        ⚠️ Hinweis: R-Bits wurden vor diesem Schritt zurückgesetzt!
                      </p>
                    )}

                    {/* Tabellenansicht */}
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Vorheriger Zustand */}
                      {step > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">🔙 Vorheriger Zustand (Schritt {step - 1})</h4>
                          <table className="w-full text-sm border">
                            <thead>
                              <tr>
                                <th>Frame</th>
                                <th>Seite</th>
                                <th>R</th>
                                <th>M</th>
                                <th>Klasse</th>
                              </tr>
                            </thead>
                            <tbody>
                              {userHistory[step - 1]?.map((f, idx) => (
                                <tr key={idx}>
                                  <td>#{idx + 1}</td>
                                  <td>{f.page ?? "-"}</td>
                                  <td>{f.R ? "1" : "0"}</td>
                                  <td>{f.M ? "1" : "0"}</td>
                                  <td>{calculateNRUClass(f.R, f.M)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Aktueller Zustand */}
                      <div>
                        <h4 className="font-semibold mb-2">✏️ Aktueller Zustand (Schritt {step})</h4>
                        <table className="w-full text-sm border">
                          <thead>
                            <tr>
                              <th>Frame</th>
                              <th>Seite</th>
                              <th>R</th>
                              <th>M</th>
                              <th>Klasse</th>
                            </tr>
                          </thead>
                          <tbody>
                            {currentFrames.map((f, idx) => (
                              <tr key={idx}>
                                <td>#{idx + 1}</td>
                                <td
                                  onClick={() => {
                                    if (!isInitialStep) {
                                      updateFrame(idx, "page", null);
                                      setFeedback([]);
                                      setNruStepCorrect(false);

                                    }
                                  }}
                                  onDragOver={(e) => e.preventDefault()}
                                  onDrop={(e) => {
                                    const droppedPage = parseInt(e.dataTransfer.getData("text/plain"), 10);
                                    if (!isNaN(droppedPage)) {
                                      updateFrame(idx, "page", droppedPage);
                                      setFeedback([]);
                                      setNruStepCorrect(false);
                                    }
                                  }}
                                  className="drop-zone border px-2 py-1 rounded cursor-pointer"
                                >
                                  {f.page !== null ? f.page : (isInitialStep ? "-" : "🡇")}
                                </td>
                                <td>
                                  <input
                                    type="checkbox"
                                    checked={f.R}
                                    disabled={isInitialStep}
                                    onChange={() => {
                                      updateFrame(idx, "R", !f.R)
                                      setFeedback([]);
                                      setNruStepCorrect(false);
                                    }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="checkbox"
                                    checked={f.M}
                                    disabled={isInitialStep}
                                    onChange={() => {
                                      updateFrame(idx, "M", !f.M)
                                      setFeedback([]);
                                      setNruStepCorrect(false);
                                    }}
                                  />
                                </td>
                                <td>{calculateNRUClass(f.R, f.M)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="flex flex-col items-start gap-4">
                    {/* Steuerung */}
                    <div className="flex gap-4">
                      <Button onClick={() => setStep((s) => Math.max(0, s - 1))}>
                        ⬅️ Zurück
                      </Button>

                      <Button onClick={validateStep} disabled={step === 0 || !nruInputMade}>
                        ✅ Überprüfen
                      </Button>

                      <Button
                        onClick={() => {
                          if (step === 0 || nruStepCorrect) {
                            setStep((s) => Math.min(accessSequence.length, s + 1));
                            setFeedback([]);
                            setNruStepCorrect(false);
                          } else {
                            toast.error("Bitte zuerst den aktuellen Schritt korrekt lösen.");
                          }
                        }}
                        variant="outline"
                      >
                        ➡️ Weiter
                      </Button>
                    </div>

                    {/* Feedback-Meldungen */}
                    <div className="validation-message space-y-1">
                      {feedback.map((line, i) => (
                        <p
                          key={i}
                          className={
                            line.startsWith("✅")
                              ? "text-green-600"
                              : line.startsWith("❌")
                              ? "text-red-600"
                              : "text-yellow-600"
                          }
                        >
                          {line}
                        </p>
                      ))}
                    </div>
                  </CardFooter>
                </Card>
              )}
            </div>
          </div>
        )}

          {/* Success Modal */}
          <SuccessModal
          isOpen={showSuccessModal}
          onClose={() => setShowSuccessModal(false)}
          onReset={resetTrainer}
          onNewTask={resetTrainer}
          successMessage={successMessage}
          timeNeeded={timeNeeded}
          score={score}
          taskToken={taskToken ?? ""}
          onSaveScore={async (scoreData) => {
            await handleSaveScore(scoreData);
          }}
          showTokenShare={true}
          leaderboardData={leaderboardData}
        />

        {/* Leaderboard */}
        <div className="leaderboard">
          <Leaderboard reloadTrigger={reload} table="paging" />
        </div>
 
      </div>
    </MainLayout>
    
  );
}