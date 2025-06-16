import { useCallback, useEffect, useState } from "react";
import "../assets/styles/PagingTrainer.css";
import { MainLayout } from "../layouts/MainLayout";
import { Leaderboard } from "../components/Leaderboard";
import { calculateNRUClass, validateFIFO } from "../utils/pagingAlgorithms";

export default function PagingTrainer() {

  type FrameMeta = {
    page: number | null;
    R: boolean;
    M: boolean;
  };
  const [frameCount, setFrameCount] = useState(4);
  const [pageFrames, setPageFrames] = useState<FrameMeta[]>([]);
  const [accessSequence, setAccessSequence] = useState<number[]>([]);
  const [reload] = useState(0); 
  const [mode, setMode] = useState<"FIFO" | "NRU" | null>(null);
  const [tableData, setTableData] = useState<(number | null)[][]>([]);
  const [errorTable, setErrorTable] = useState<boolean[][]>([]);


  const generateAccessSequence = (length: number, maxPage: number): number[] => {
    const sequence: number[] = [];
    for (let i = 0; i < length; i++) {
      sequence.push(Math.floor(Math.random() * maxPage));
    }
    return sequence;
  };

  const resetTrainer = useCallback(() => {
    
    const initialFrames = Array.from({ length: frameCount }, () => ({
      page: null,
      R: false,
      M: false,
    }));
    setPageFrames(initialFrames);
    setAccessSequence(generateAccessSequence(10, 10));
    setTableData(
      Array.from({ length: frameCount }, () =>
        Array.from({ length: 10 }, () => null)
      )
    );
    setErrorTable(
        Array.from({ length: frameCount }, () =>
          Array.from({ length: 10 }, () => false)
        )
      );
  }, [frameCount]);
  
  

  useEffect(() => {
  resetTrainer();
}, [frameCount, resetTrainer]);

  const validateTable = (): boolean => {
    const errors: boolean[][] = tableData.map((row) =>
      row.map((cell) => cell !== null && (cell < 0 || cell > 9))
    );
    setErrorTable(errors);
    const hasErrors = errors.some((row) => row.some((cell) => cell));
    if (hasErrors) {
      alert("Einige Eingaben sind ungültig (nur Seiten 0–9 erlaubt).");
      return false;
    } else {
      return true;
    }
  };


  const checkSolution = () => {
    if (!mode) {
      alert("Bitte wähle zuerst einen Modus aus.");
      return;
    }

    const isTableEmpty = tableData.every(row =>
      row.every(cell => cell === null)
    );
    if (isTableEmpty) {
      alert("❌ Bitte fülle mindestens einen Schritt der Tabelle aus.");
      return;
    }
    
    if (!validateTable()) return;
  
    if (mode === "FIFO") {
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
            feedbackMessages.push(
              `Zelle [Frame ${row + 1}, Schritt ${col + 1}]: erwartet ${correctValue}, aber ${userValue} eingegeben.`
            );
          }
        }
      }
  
      setErrorTable(newErrorTable);
  
      if (feedbackMessages.length === 0) {
        alert("🎉 Korrekt! Alle Eingaben stimmen mit dem FIFO-Verlauf überein.");
      } else {
        alert(`❌ ${feedbackMessages.length} Fehler gefunden:\n\n${feedbackMessages.join("\n")}`);
      }
    } else {
      alert("Nur FIFO wird bisher unterstützt.");
    }
  };
  
  

  return (
    <MainLayout
      headerProps={{
        onReset: resetTrainer,
        onNewTask: resetTrainer,
        elapsedTime: 0,
      }}
    >
      <div className="paging-trainer">
        <h1  className="title" >Paging Trainer</h1>
        <p className="description"> 
          Wähle unten einen Modus und führe die Paging-Algorithmen Schritt für Schritt aus.
        </p>
        <div className="button-group">
            {["FIFO", "NRU"].map((m) => (
                <button
                key={m}
                className={`mode-button ${mode === m ? "selected" : ""}`}
                onClick={() => setMode(m as "FIFO" | "NRU")}
                >
                {m}
                </button>
            ))}
        </div>
        <div className="config">
          <label>
            Anzahl Page Frames:
            <select
              value={frameCount}
              onChange={(e) => setFrameCount(Number(e.target.value))}
            >
              {[3, 4, 5, 6].map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="sequence-display">
          <h3>Speicherzugriffssequenz</h3>
          <div className="access-sequence">
            {accessSequence.map((page, index) => (
              <span key={index} className="access-cell">
                {page}
              </span>
            ))}
          </div>
        </div>
      
      {/* FIFO-Tabelle anzeigen, wenn Modus FIFO ist */}
      {mode === "FIFO" && (
        <div className="frame-table">
          <h3>Seitentabelle</h3>
          <table>
            <thead>
              <tr>
                <th>Frame</th>
                {accessSequence.map((_, idx) => (
                  <th key={idx}>{idx + 1}</th>
                ))}
              </tr>
            </thead>
            <tbody>
                {pageFrames.map((_, frameIndex) => (
                <tr key={frameIndex}>
                    <td>#{frameIndex + 1}</td>
                    {accessSequence.map((_, colIdx) => (
                    <td key={colIdx}>
                    <input
                        type="number"
                        min={0}
                        max={9}
                        className={`table-input ${errorTable[frameIndex]?.[colIdx] ? "input-error" : ""}`}
                        value={tableData[frameIndex]?.[colIdx] ?? ""}
                        onChange={(e) => {
                            const value = e.target.value === "" ? null : Number(e.target.value);
                            setTableData((prev) => {
                            const updated = [...prev];
                            updated[frameIndex] = [...updated[frameIndex]];
                            updated[frameIndex][colIdx] = value;
                            return updated;
                            });

                            setErrorTable((prev) => {
                            const updated = [...prev];
                            updated[frameIndex] = [...updated[frameIndex]];
                            updated[frameIndex][colIdx] = false;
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
        </div>
      )}
    
    {/* NRU-Tabelle anzeigen, wenn Modus NRU ist */}
    {mode === "NRU" && (
      <div className="nru-info">
            <h3>R-/M-Bits & NRU-Klasse je Frame</h3>
            <table className="nru-table">
              <thead>
                <tr>
                  <th>Frame</th>
                  <th>Seite</th>
                  <th>R-Bit</th>
                  <th>M-Bit</th>
                  <th>NRU-Klasse</th>
                </tr>
              </thead>
              <tbody>
                {pageFrames.map((frame, index) => (
                  <tr key={index}>
                    <td>#{index + 1}</td>
                    <td>{frame.page !== null ? frame.page : "-"}</td>
                    <td>
                      <input
                        type="checkbox"
                        checked={frame.R}
                        onChange={() => {
                          const updated = [...pageFrames];
                          updated[index] = { ...updated[index], R: !frame.R };
                          setPageFrames(updated);
                        }}
                      />
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        checked={frame.M}
                        onChange={() => {
                          const updated = [...pageFrames];
                          updated[index] = { ...updated[index], M: !frame.M };
                          setPageFrames(updated);
                        }}
                      />
                    </td>
                    <td>{calculateNRUClass(frame.R, frame.M)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
        </div>
      )}



        <div className="validation-controls">
          <button onClick={checkSolution} className="validate-button">
            Lösung überprüfen
          </button>
        </div>
       </div>

      <div className="leaderboard">
        <Leaderboard reloadTrigger={reload} table="paging" />
      </div>
    </MainLayout>
  );
}
