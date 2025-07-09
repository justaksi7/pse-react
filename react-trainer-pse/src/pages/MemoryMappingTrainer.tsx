// React Hooks für State-Management und Lifecycle-Funktionen
import { useState, useEffect, useCallback } from "react";
// React Router Hooks für Navigation und URL-Parameter
import { useParams, useNavigate } from "react-router-dom";
// Layout-Komponente für einheitliche Seitenstruktur
import { MainLayout } from "../layouts/MainLayout";
// Business-Logic für Memory Mapping Aufgaben und Scoring
import { generateMemoryMappingTask, MemoryMappingTask, calculateScore } from "../trainer-business-logic/memoryMappingAlgorithm";
// Komponenten für UI-Elemente
import { Leaderboard } from "../components/Leaderboard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SuccessModal } from "../components/SuccessModal";
// Custom Hook für Leaderboard-Funktionalität
import { useLeaderboard } from "../hooks/useLeaderboard";

export default function MemoryMappingTrainer() {
  // React Router: URL-Parameter extrahieren (token für geteilte Aufgaben)
  const { token } = useParams();
  // React Router: Navigation zwischen Seiten
  const navigate = useNavigate();
  
  // React State: Lokale Komponenten-Zustandsverwaltung
  const [task, setTask] = useState<MemoryMappingTask | null>(null); // Aktuelle Aufgabe
  const [userMappings, setUserMappings] = useState<number[]>([]); // Benutzer-Eingaben
  const [feedback, setFeedback] = useState({ message: "", isCorrect: false }); // Feedback-Nachrichten
  const [showSuccessModal, setShowSuccessModal] = useState(false); // Modal-Sichtbarkeit
  const [showWarningModal, setShowWarningModal] = useState(false); // Warning-Modal
  const [successMessage, setSuccessMessage] = useState(""); // Erfolgs-Nachricht
  const [timeNeeded, setTimeNeeded] = useState(""); // Formatierte Zeit
  const [startTime, setStartTime] = useState<number | null>(null); // Startzeit für Timer
  const [elapsedTime, setElapsedTime] = useState<number>(0); // Verstrichene Zeit in Sekunden
  const [attempts, setAttempts] = useState(0); // Anzahl der Versuche
  const [score, setScore] = useState<number | null>(null); // Berechneter Score

  // Custom Hook: Kapselt Leaderboard-Logik und API-Aufrufe
  const { leaderboardData, handleSaveScore, reload: leaderboardReload } = useLeaderboard("memory");

  // React useEffect: Timer-Effekt läuft kontinuierlich im Hintergrund
  // Dependency Array [startTime] sorgt dafür, dass der Effekt nur bei Startzeit-Änderung neu initialisiert wird
  useEffect(() => {
    const interval = setInterval(() => {
      if (startTime) {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }
    }, 1000);
    // Cleanup-Funktion: Verhindert Memory Leaks beim Unmounting der Komponente
    return () => clearInterval(interval);
  }, [startTime]);

  // Hilfsfunktion: Zeit-Formatierung (reine Funktion ohne Framework-Abhängigkeiten)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // React useEffect: Initialisierung der Komponente beim ersten Render
  // Dependency Array [token] sorgt für erneute Ausführung bei URL-Parameter-Änderung
  useEffect(() => {
    if (token) {
      // Token-basierte Aufgabe: Dekodierung aus URL-Parameter
      try {
        const json = atob(token); // Base64-Dekodierung
        const data: MemoryMappingTask = JSON.parse(json); // JSON-Parsing
        setTask(data);
        setUserMappings(Array(data.virtualAddresses.length).fill(0));
      } catch {
        // Error Handling: Bei ungültigem Token Warning anzeigen
        setShowWarningModal(true);
      }
    } else {
      // Neue Aufgabe generieren wenn kein Token vorhanden
      generateNewTask();
    }
    setStartTime(Date.now());
  }, [token]);

  // React useEffect: Browser-Navigation abfangen
  // Verhindert ungewolltes Verlassen der Seite über Browser-Zurück-Button
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      event.preventDefault();
      // React Router: Programmatische Navigation zur Homepage
      navigate("/", { replace: true });
    };
    // Browser History API: State pushen und Event Listener registrieren
    window.history.pushState(null, "", window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    
    // Cleanup: Event Listener entfernen beim Unmounting
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [navigate]); // Dependency: navigate-Funktion

  // React useCallback: Memoization der Funktion verhindert unnötige Re-Renders
  // Dependency Array [navigate] sorgt für Neuerstellung nur bei Navigation-Änderung
  const generateNewTask = useCallback(() => {
    // State Reset: Alle relevanten Zustände zurücksetzen
    setShowSuccessModal(false);
    setAttempts(0);
    setScore(null);
    
    // Business Logic: Neue Aufgabe generieren
    const newTask = generateMemoryMappingTask();
    // Token Generation: Base64-Enkodierung für URL-Sharing
    const newToken = btoa(JSON.stringify(newTask));
    
    // React Router: URL-Update mit neuem Token
    navigate(`/mapping/${newToken}`);
    
    // State Updates: Komponenten-Zustand aktualisieren
    setTask(newTask);
    setUserMappings(Array(newTask.virtualAddresses.length).fill(0));
    setFeedback({ message: "", isCorrect: false });
    setStartTime(Date.now());
    setElapsedTime(0);
  }, [navigate]);

  // Event Handler: Reset-Funktionalität ohne neue Aufgabe
  const resetTask = () => {
    // State Reset: UI-Zustand zurücksetzen
    setShowSuccessModal(false);
    setAttempts(0);
    setScore(null);
    
    if (task) {
      // Bestehende Aufgabe beibehalten, nur Benutzer-Eingaben zurücksetzen
      setUserMappings(Array(task.virtualAddresses.length).fill(0));
      setFeedback({ message: "", isCorrect: false });
      setStartTime(Date.now());
      setElapsedTime(0);
    }
  };

  // Event Handler: Benutzer-Eingabe verarbeiten
  // React Pattern: Controlled Components - Input-Werte werden von React State gesteuert
  const handleInputChange = (index: number, value: number) => {
    // Immutable State Update: Neues Array erstellen statt bestehendes zu mutieren
    const updated = [...userMappings];
    updated[index] = value;
    setUserMappings(updated);
  };

  // Event Handler: Haupt-Validierungs- und Scoring-Logik
  const handleSubmit = () => {
    if (!task) return; // Early Return Pattern: Sicherheitscheck
    
    // Validierung: Eingaben auf gültigen Bereich prüfen
    const invalidIndex = userMappings.findIndex(
      (m) => m < 0 || m >= task.frameCount
    );
    if (invalidIndex !== -1) {
      // State Update: Attempt Counter und Feedback
      setAttempts(prev => prev + 1);
      setFeedback({
        message: `Ungültige Zuordnung in Zeile ${invalidIndex + 1}: Rahmen ${userMappings[invalidIndex]} liegt außerhalb des Bereichs 0 bis ${task.frameCount - 1}.`,
        isCorrect: false,
      });
      return;
    }
    
    // Business Logic: Korrektheit überprüfen
    const wrongIndices = userMappings
      .map((m, i) => (m !== task.correctMappings[i] ? i : -1))
      .filter((i) => i !== -1);
    if (wrongIndices.length > 0) {
      // State Update: Fehler-Feedback
      setAttempts(prev => prev + 1);
      const rows = wrongIndices.map((i) => i + 1).join(', ');
      setFeedback({
        message: `Falsche Zuordnung in Zeilen: ${rows}.`,
        isCorrect: false,
      });
      return;
    }
    
    // Erfolg: State Updates für Modal und Scoring
    setFeedback({ message: "", isCorrect: true });
    setTimeNeeded(formatTime(elapsedTime));
    setSuccessMessage("Alle Zuordnungen sind korrekt!");
    // Business Logic: Score-Berechnung
    const calculated = calculateScore(elapsedTime, attempts);
    setScore(calculated);
    // UI State: Modal anzeigen
    setShowSuccessModal(true);
  };

  // Early Return Pattern: Loading State während Task-Initialisierung
  if (!task) return <div>Loading...</div>;

  // JSX Return: React Component Rendering
  return (
    // Layout-Komponente: Wiederverwendbare Seitenstruktur mit Props
    <MainLayout
      headerProps={{
        onReset: resetTask, // Callback-Funktion für Reset-Button
        onNewTask: generateNewTask, // Callback-Funktion für New Task-Button
        elapsedTime, // State-Wert für Timer-Anzeige
      }}
    >
      {/* Shadcn/UI Card: Styled Container-Komponente */}
      <Card className="w-full max-w-3xl mx-auto bg-white">
        <CardHeader>
          <CardTitle>Memory Mapping Trainer</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-2">Ordne die virtuellen Adressen den physischen Page-Frames korrekt zu.</p>
          
          {/* Task-Parameter Anzeige */}
          <div className="flex gap-8 mb-4">
            <div>
              <span className="font-semibold">Page Size:</span> {task.pageSize}
            </div>
            <div>
              <span className="font-semibold">Frame Count:</span> {task.frameCount}
            </div>
          </div>
          <Separator className="mb-4" />
          
          {/* Responsive Table: Aufgaben-Darstellung */}
          <div className="overflow-x-auto">
            <table className="min-w-full border rounded-md mb-4">
              <thead>
                <tr className="bg-muted">
                  <th className="py-2 px-4 border-b text-left">Virtual Address</th>
                  <th className="py-2 px-4 border-b text-left">Frame Mapping</th>
                </tr>
              </thead>
              <tbody>
                {/* React Array Mapping: Dynamische Tabellen-Zeilen */}
                {task.virtualAddresses.map((addr, i) => (
                  <tr key={i}>
                    <td className="py-2 px-4 border-b">{addr}</td>
                    <td className="py-2 px-4 border-b">
                      {/* Controlled Input: React State bindet Input-Wert */}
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
          
          {/* Event Handler: Button-Click triggert Validierung */}
          <Button className="mb-2" onClick={handleSubmit}>Check Mappings</Button>
          
          {/* Conditional Rendering: Feedback nur bei Bedarf anzeigen */}
          {!showSuccessModal && feedback.message && (
            <div className={`mt-2 p-2 rounded ${feedback.isCorrect ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
              {feedback.message}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal-Komponente: Erfolgs-Dialog mit komplexer Callback-Struktur */}
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        successMessage={successMessage}
        timeNeeded={timeNeeded}
        score={score}
        taskToken={task ? btoa(JSON.stringify(task)) : ""}
        // Async Callback: Integration mit Custom Hook für API-Calls
        onSaveScore={async (scoreData) => {
          await handleSaveScore(scoreData);
        }}
        // State Reset Callbacks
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

      {/* Conditional Rendering: Warning Modal für ungültige Tokens */}
      {showWarningModal && (
        <>
          {/* Imperative Alert: Browser-API außerhalb React */}
          {alert("The provided token is not valid. A new one will be generated.")}
          {/* State Update Chain: Mehrere State-Updates in Folge */}
          {setShowWarningModal(false)}
          {generateNewTask()}
          {null}
        </>
      )}

      {/* Leaderboard-Komponente: Eigenständige Komponente mit Props */}
      <Leaderboard reloadTrigger={leaderboardReload} table="memory" />
    </MainLayout>
  );
}