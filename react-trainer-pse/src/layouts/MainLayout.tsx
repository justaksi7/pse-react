// src/layouts/MainLayout.tsx
import React from "react";
import MarkdownViewer from "../components/MarkdownViewer";
import Header from "../components/Header";
import { useState } from "react";
import { useFetchMarkdown } from "../hooks/useFetchMarkdown";

interface MainLayoutProps {
  children: React.ReactNode;
  headerProps: {
    onReset: () => void;
    onNewTask: () => void;
    elapsedTime: number;
  };
}

export const MainLayout = ({
  children,
  headerProps,
}: MainLayoutProps) => {

  const [showExplanation, setShowExplanation] = useState(false);
  const markdown = useFetchMarkdown(showExplanation);
  const toggleExplanation = () => {
    setShowExplanation(prev => !prev);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="p-4 bg-accent flex items-center justify-between">
        <a href="/" className="text-xl font-bold">PSE-React-Trainer</a>
        <button className="toggle-explanation" onClick={toggleExplanation}>
          {showExplanation ? 'Erklärung Verbergen' : 'Aufgabe Erklären'}
        </button>

        {showExplanation && (
          <div className="explanation">
            <h3>Erklärung</h3>
            <p>
              This section explains the concepts behind the Banker's Algorithm...
              {/* Add your explanation here */}
            </p>
            <MarkdownViewer markdown={markdown} />
          </div>
        )}

      </header>

      <Header {...headerProps} />

      <main className="p-4">
        {children}
      </main>

      <footer className="p-4 text-center text-sm text-muted">
        © 2025 PSE-React-Trainer. Alle Rechte vorbehalten.
      </footer>
    </div>
  );
};
