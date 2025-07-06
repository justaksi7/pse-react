import React from "react";
import Header from "../components/Header";
import { Toaster } from "sonner";

interface MainLayoutProps {
  children: React.ReactNode;
  headerProps: {
    onReset: () => void;
    onNewTask: () => void;
    elapsedTime: number;
  };
}

export const MainLayout = ({ children, headerProps }: MainLayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground bg-muted">
      <Header {...headerProps} />
      <main className="flex-col">
        {children}
      </main>
      <Toaster  position="top-right" richColors closeButton />
      <footer className="text-center text-sm text-black font-bold">
        © 2025 PSE-React-Trainer. Alle Rechte vorbehalten.
      </footer>
    </div>
  );
};
