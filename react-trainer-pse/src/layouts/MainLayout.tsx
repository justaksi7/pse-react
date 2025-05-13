// src/layouts/MainLayout.tsx
import React from "react";
import MarkdownViewer from "../components/MarkdownViewer";

interface MainLayoutProps {
  children: React.ReactNode;
  showExplanation: boolean;
  markdown: string;
  toggleExplanation: () => void;  // Add this line
}


export const MainLayout = ({ children, showExplanation, markdown }: MainLayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="p-4 bg-accent flex items-center justify-between">
        <a href="/" className="text-xl font-bold">PSE-React-Trainer</a>
      </header>

      <main className="p-4">
        {showExplanation && (
          <div className="explanation mb-4">
            
            <MarkdownViewer markdown={markdown} />
          </div>
        )}
        {children}
      </main>

      <footer className="p-4 text-center text-sm text-muted">
        © 2025 PSE-React-Trainer. Alle Rechte vorbehalten.
      </footer>
    </div>
  );
};
