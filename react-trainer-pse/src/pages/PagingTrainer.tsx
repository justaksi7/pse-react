import { useCallback, useEffect, useState } from "react";
import "../assets/styles/PagingTrainer.css";
import { MainLayout } from "../layouts/MainLayout";
import { Leaderboard } from "../components/Leaderboard";
import { validateFIFO, validateNRU, calculateNRUClass } from "../utils/pagingAlgorithms";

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

  // NRU State
  const [step, setStep] = useState(0);
  const [userHistory, setUserHistory] = useState<FrameMeta[][]>([]);
  const [solution, setSolution] = useState<ReturnType<typeof validateNRU> | null>(null);
  const [feedback, setFeedback] = useState<string[]>([]);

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
      setTableData(
        Array.from({ length: frameCount }, () => Array.from({ length: 10 }, () => null))
      );
      setErrorTable(
        Array.from({ length: frameCount }, () => Array.from({ length: 10 }, () => false))
      );
    }

    setAccessSequence(sequence);
    setFeedback([]);
  }, [frameCount, mode]);

  useEffect(() => {
    if (mode) resetTrainer();
  }, [mode, resetTrainer]);

  const validateTable = (): boolean => {
    const errors: boolean[][] = tableData.map((row) =>
      row.map((cell) => cell !== null && (cell < 0 || cell > 9))
    );
    setErrorTable(errors);
    return !errors.some((row) => row.some((cell) => cell));
  };

  const checkSolution = () => {
    if (!mode) return;

    if (mode === "FIFO") {
      if (!validateTable()) return;

      const { expected } = validateFIFO(accessSequence, frameCount);
      const feedbackMessages: string[] = [];
      const newErrorTable = errorTable.map((row) => [...row]);

      for (let row = 0; row < frameCount; row++) {
        for (let col = 0; col < accessSequence.length; col++) {
          const userValue = tableData[row][col];
          const correctValue = expected[row][col];
          const isCorrect = userValue === correctValue;
          newErrorTable[row][col] = !isCorrect;
          if (!isCorrect && userValue !== null) {
            feedbackMessages.push(`Zelle [Frame ${row + 1}, Schritt ${col + 1}]: erwartet ${correctValue}, aber ${userValue} eingegeben.`);
          }
        }
      }

      setErrorTable(newErrorTable);
      alert(feedbackMessages.length === 0 ? "🎉 Korrekt!" : `❌ ${feedbackMessages.length} Fehler gefunden:\n\n${feedbackMessages.join("\n")}`);
    }
  };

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

  const validateStep = () => {
    if (!solution || step === 0) return;

    const expected = solution.metaHistory?.[step - 1] || [];
    const actual = userHistory[step] || [];
    const messages: string[] = [];

    for (let i = 0; i < frameCount; i++) {
      const e = expected[i];
      const a = actual[i];
      if (e.page !== a.page || e.R !== a.R || e.M !== a.M) {
        messages.push(`❌ Frame ${i + 1}: erwartet Seite ${e.page}, R=${e.R}, M=${e.M}`);
      }
    }

    if (messages.length === 0) {
      const feedbackLines = solution.feedback?.filter(line =>
        line.startsWith(`Schritt ${step}:`)
      ) || [];

      messages.push(`✅ Schritt ${step}: korrekt!`);
      messages.push(...feedbackLines);
    }

    setFeedback(messages);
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
            </div>

            <div className="layout-right">
              {mode === "FIFO" && (
                <div className="frame-table">
                    <h3 className="table-title">Seitentabelle (FIFO)</h3>
                      <table>
                        <thead>
                          <tr>
                            <th>Frame</th> {/* Frame bleibt gleich */}
                            {accessSequence.map((_, idx) => <th key={idx}>Schritt {idx + 1}</th>)} {/* Zeitschritte als Schritte */
                            }
                          </tr>
                        </thead>
                        <tbody>
                          {tableData.map((row, rowIdx) => (
                            <tr key={rowIdx}>
                              <td>#{rowIdx + 1}</td> {/* Frame-Nummer */}
                              {row.map((val, colIdx) => (
                                <td key={colIdx}>
                                  <input
                                    type="number"
                                    min={0}
                                    max={9}
                                    value={val ?? ""}
                                    className={`table-input ${errorTable[rowIdx]?.[colIdx] ? "input-error" : ""}`}
                                    onChange={(e) => {
                                      const value = e.target.value === "" ? null : Number(e.target.value);
                                      setTableData(prev => {
                                        const updated = [...prev];
                                        updated[rowIdx] = [...updated[rowIdx]];
                                        updated[rowIdx][colIdx] = value;
                                        return updated;
                                      });
                                    }}
                                  />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>

                  <div className="validation-controls">
                    <button onClick={checkSolution} className="validate-button">
                      Lösung überprüfen
                    </button>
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
                              <td><input type="number" value={f.page ?? ""} disabled={isInitialStep} onChange={(e) => updateFrame(idx, "page", Number(e.target.value))} /></td>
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
                    <button onClick={validateStep} disabled={step === 0}>✅ Überprüfen</button>
                    <button onClick={() => setStep(s => Math.min(accessSequence.length, s + 1))}>➡️ Weiter</button>
                  </div>
                  <div className="feedback-box">
                    {feedback.map((line, i) => <p key={i} className={line.includes("R-Bits wurden") ? "bit-reset-info" : ""}>{line}</p>)}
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