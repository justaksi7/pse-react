import { useCallback, useEffect, useState } from "react";
import "../assets/styles/PagingTrainer.css";
import { MainLayout } from "../layouts/MainLayout";
import { Leaderboard } from "../components/Leaderboard";
import { validateFIFO } from "../utils/pagingAlgorithms";

export default function PagingTrainer() {
  const [frameCount, setFrameCount] = useState(4);
  const [pageFrames, setPageFrames] = useState<(number | null)[]>([]);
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
    const initialFrames = new Array(frameCount).fill(null);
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

  const validateTable = () => {
    const errors: boolean[][] = tableData.map((row) =>
      row.map((cell) => cell !== null && (cell < 0 || cell > 9))
    );
    setErrorTable(errors);
    const hasErrors = errors.some((row) => row.some((cell) => cell));
    if (hasErrors) {
      alert("Einige Eingaben sind ungültig (nur Seiten 0–9 erlaubt).");
    } else {
      alert("Alle Eingaben sind gültig!");
    }
  };

  const checkSolution = () => {
    if (!mode) {
      alert("Bitte wähle zuerst einen Modus aus.");
      return;
    }
  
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
