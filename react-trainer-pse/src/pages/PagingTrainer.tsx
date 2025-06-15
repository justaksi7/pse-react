import React, { useState } from "react";
import "../assets/styles/PagingTrainer.css";

const PagingTrainer: React.FC = () => {
  const [selectedMode, setSelectedMode] = useState<string | null>(null);

  const handleModeSelect = (mode: string) => {
    if (mode === "FIFO" || mode === "NRU") {
      setSelectedMode(mode);
    } else {
      alert(`Der Modus ${mode} ist noch nicht implementiert.`);
    }
  };

  return (
    <div className="paging-trainer">
      <h1 className="title">Paging Simulation</h1>
      <p className="description">
        Wähle einen Algorithmus, um die Paging-Simulation zu starten:
      </p>
      <div className="button-group">
        {["FIFO", "NRU", "Second Chance", "LRU"].map((mode) => (
          <button
            key={mode}
            className={`mode-button ${
              selectedMode === mode ? "selected" : ""
            }`}
            onClick={() => handleModeSelect(mode)}
          >
            {mode}
          </button>
        ))}
      </div>
      {selectedMode && (
        <div className="simulator-placeholder">
          <p>🔧 Simulation für <strong>{selectedMode}</strong> wird hier erscheinen.</p>
        </div>
      )}
    </div>
  );
};

export default PagingTrainer;
