import { useCallback, useEffect, useState } from "react";
import "../assets/styles/PagingTrainer.css";
import { MainLayout } from "../layouts/MainLayout";
import { Leaderboard } from "../components/Leaderboard";
import { validateFIFO, validateNRU, calculateNRUClass } from "../utils/pagingAlgorithms";


const PageCard = ({ page }: { page: number }) => (
  <div
    className="page-card"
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

  const [frameCount, setFrameCount] = useState(4);
  const [accessSequence, setAccessSequence] = useState<number[]>([]);
  const [mode, setMode] = useState<"FIFO" | "NRU" | null>(null);
  const [reload] = useState(0);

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

  const generateAccessSequence = (length: number, maxPage: number): number[] => {
    return Array.from({ length }, () => Math.floor(Math.random() * maxPage));
  };

  const resetTrainer = useCallback(() => {
    const initialFrames: FrameMeta[] = Array.from({ length: frameCount }, () => ({
      page: Math.floor(Math.random() * 10),
      R: Math.random() < 0.5,
      M: Math.random() < 0.5,
    }));

    const sequence = generateAccessSequence(10, 10);

    if (mode === "NRU") {
      const history: FrameMeta[][] = [
        initialFrames.map(f => ({ ...f })),
        ...Array.from({ length: 10 }, () => Array.from({ length: frameCount }, () => ({ page: null, R: false, M: false })))
      ];

      setUserHistory(history);
      setSolution(validateNRU(sequence, frameCount, initialFrames));
      setStep(0);
    } else {
      const empty = Array.from({ length: frameCount }, () => Array.from({ length: 10 }, () => null));
      setTableData(empty);
      setErrorTable(empty.map(row => row.map(() => false)));
      const solution = validateFIFO(sequence, frameCount);
      setFifoSolution(solution.expected);
      setFifoStep(0);
      setFifoStepCorrect(false);
    }
    
    setAccessSequence(sequence);
    setFeedback([]);
  }, [frameCount, mode]);

  useEffect(() => {
    if (mode) resetTrainer();
  }, [mode, resetTrainer]);

  const updateFrame = <K extends keyof FrameMeta>(frameIdx: number, field: K, value: FrameMeta[K]) => {
    setUserHistory(prev => {
      const updated = [...prev];
      const stepData = [...updated[step]];
      const frame = { ...stepData[frameIdx], [field]: value };
      stepData[frameIdx] = frame;
      updated[step] = stepData;
      return updated;
    });
  };

  useEffect(() => {
    // Prüfe, ob in der aktuellen Spalte (fifoStep) mindestens ein Wert eingegeben wurde
    const inputMade = tableData.some(row => row[fifoStep] !== null && row[fifoStep] !== undefined);
    setFifoInputMade(inputMade);
  }, [fifoStep, tableData]);

  useEffect(() => {
    setFifoMessage(null);
    setFifoStepCorrect(false);
  }, [fifoStep]);
  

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
    } else {
      setFeedback(["❌ Antwort ist falsch. Bitte überprüfe deine Eingaben."]);
    }
    setNruStepCorrect(allCorrect);
  };
  
  

  const currentFrames = mode === "NRU" ? userHistory[step] || [] : [];
  const isInitialStep = step === 0;
  const currentAccess = accessSequence[step - 1];

  const handleModeSelection = (m: string) => {
    if (m === "FIFO" || m === "NRU") {
      setMode(m as "FIFO" | "NRU");
    } else {
      alert(`🚧 Der Modus "${m}" ist noch nicht implementiert.`);
    }
  };
  

  const checkCurrentFifoStep = async () => {
  if (!fifoSolution) return;

  setCheckingFifo(true);
  setFifoMessage(null);  // Alte Nachricht löschen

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
  } else {
    setFifoMessage("❌ Antwort ist falsch. Bitte überprüfe deine Eingaben.");
  }

  setCheckingFifo(false);
};

useEffect(() => {
  if (mode === "NRU" && step > 0) {
    const inputMade = userHistory[step]?.some(f => f.page !== null);
    setNruInputMade(!!inputMade);
  } else {
    setNruInputMade(false);
  }
}, [userHistory, step, mode]);

  
  

  return (
    <MainLayout
      headerProps={{ onReset: resetTrainer, onNewTask: resetTrainer, elapsedTime: 0 }}
    >
      <div className="paging-trainer">
        <h1 className="title">Paging Trainer</h1>
        <p className="description">Wähle einen Modus und bearbeite die Schritte.</p>

        <div className="button-group">
          {['FIFO', 'Second Chance', 'NRU', 'LRU'].map((m) => (
            <button
              key={m}
              className={`mode-button ${mode === m ? "selected" : ""}`}
              onClick={() => handleModeSelection(m)}
            >
              {m}
            </button>
          ))}
        </div>

        {mode && (
          <div className="layout-split">
            <div className="layout-left">
              <div className="config">
                <label>
                  Anzahl Frames:
                  <select value={frameCount} onChange={(e) => setFrameCount(Number(e.target.value))}>
                    {[3, 4, 5, 6].map((count) => (
                      <option key={count} value={count}>{count}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="sequence-display">
                <h3>Page Zugriffsequenz</h3>
                <div className="access-sequence">
                  {accessSequence.map((page, idx) => (
                    <span key={idx} className={`access-cell ${idx + 1 === step ? "active" : ""}`}>{page}</span>
                  ))}
                </div>
              </div>
              <div className="page-pool">
                <h4>Seiten</h4>
                <div className="page-pool-grid">
                  {Array.from({ length: 10 }, (_, i) => (
                    <PageCard key={i} page={i} />
                  ))}
                </div>
                <p className="drag-hint">📌 Ziehe eine Seite auf ein Frame-Feld, um sie dort einzufügen. Klicke erneut auf das Feld, um sie zu entfernen.</p>
              </div>
            </div>

            <div className="layout-right">
             {mode === "FIFO" && (
                <div className="frame-table">
                  <h3 className="table-title">Seitentabelle (FIFO – Schritt {fifoStep + 1} von {accessSequence.length})</h3>
                  <table>
                    <thead>
                      <tr>
                        <th>Frame</th>
                        {fifoStep > 0 && (
                          <th>
                            🔙 Vorheriger Zustand (Schritt {fifoStep})
                          </th>
                        )}
                        <th>
                          ✏️ Aktueller Zustand (Schritt {fifoStep + 1})
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          <td>#{rowIdx + 1}</td>
                          {fifoStep > 0 && (
                            <td>
                              <input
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
                              }
                            }}
                            className={`table-input drop-zone ${errorTable[rowIdx]?.[fifoStep] ? "input-error" : ""}`}
                          >
                            {tableData[rowIdx]?.[fifoStep] ?? "🡇"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="validation-controls">
                  <button 
                    onClick={checkCurrentFifoStep} 
                    className="validate-button"
                    disabled={!fifoInputMade || checkingFifo}
                  >
                    {checkingFifo ? "Prüfe..." : "✅ Überprüfen"}
                  </button>
                    <button
                      onClick={() => {
                        if (fifoStepCorrect) {
                          setFifoStep((s) => Math.min(accessSequence.length - 1, s + 1));
                          setFifoStepCorrect(false);
                        } else {
                          alert("Bitte zuerst den aktuellen Schritt korrekt lösen.");
                        }
                      }}
                    >
                      ➡️ Weiter
                    </button>
                    <div className="validation-message">
                      {fifoMessage && <p className={fifoStepCorrect ? "success-message" : "error-message"}>{fifoMessage}</p>}
                    </div>
                  </div>
                </div>
              )}
              
              {mode === "NRU" && (
                <>
                  <h3>Schritt {step} {step > 0 && `(Zugriff: ${currentAccess})`}</h3>

                  <div className="step-progress">
                    {accessSequence.map((_, idx) => (
                      <button
                        key={idx}
                        className={`step-button ${step === idx + 1 ? "active-step" : ""}`}
                        onClick={() => setStep(idx + 1)}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>

                  {step > 1 && step % 4 === 1 && (
                    <p className="bit-reset-info">⚠️ Hinweis: R-Bits wurden vor diesem Schritt zurückgesetzt!</p>
                  )}

                  <div className="nru-dual-view">
                    {step > 0 && (
                      <div className="nru-table-wrapper">
                        <h4>🔙 Vorheriger Zustand (Schritt {step - 1})</h4>
                        <table className="nru-step-table readonly">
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

                    <div className="nru-table-wrapper">
                      <h4>✏️ Aktueller Zustand (Schritt {step})</h4>
                      <table className="nru-step-table">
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
                                  if (!isInitialStep) updateFrame(idx, "page", null);
                                }}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                  const droppedPage = parseInt(e.dataTransfer.getData("text/plain"), 10);
                                  if (!isNaN(droppedPage)) updateFrame(idx, "page", droppedPage);
                                }}
                                className="drop-zone"
                              >
                                {f.page !== null ? f.page : (isInitialStep ? "-" : "🡇")}
                              </td>
                              <td><input type="checkbox" checked={f.R} disabled={isInitialStep} onChange={() => updateFrame(idx, "R", !f.R)} /></td>
                              <td><input type="checkbox" checked={f.M} disabled={isInitialStep} onChange={() => updateFrame(idx, "M", !f.M)} /></td>
                              <td>{calculateNRUClass(f.R, f.M)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="step-controls">
                    <button onClick={() => setStep(s => Math.max(0, s - 1))}>⬅️ Zurück</button>
                    <button onClick={validateStep} disabled={step === 0 || !nruInputMade}>
                      ✅ Überprüfen
                    </button>
                    <button
                      onClick={() => {
                        if (step === 0) {
                          // Schritt 0 darf immer weitergehen
                          setStep(s => Math.min(accessSequence.length, s + 1));
                          setNruStepCorrect(false); // Zurücksetzen, da noch nicht überprüft
                        } else if (nruStepCorrect) {
                          setStep(s => Math.min(accessSequence.length, s + 1));
                          setNruStepCorrect(false);
                        } else {
                          alert("Bitte zuerst den aktuellen Schritt korrekt lösen.");
                        }
                      }}
                      disabled={step === 0 ? false : !nruStepCorrect}
                    >
                      ➡️ Weiter
                    </button>
                  </div>
                  <div className="validation-message">
                    {feedback.map((line, i) => (
                      <p
                        key={i}
                        className={
                          line.startsWith("✅")
                            ? "success-message"
                            : line.startsWith("❌")
                            ? "error-message"
                            : "bit-reset-info"
                        }
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        <div className="leaderboard">
          <Leaderboard reloadTrigger={reload} table="paging" />
        </div>
      </div>
    </MainLayout>
  );
}