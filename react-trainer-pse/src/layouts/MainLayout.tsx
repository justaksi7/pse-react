import React from "react";
import Header from "../components/Header";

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
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header {...headerProps} />
      <main className="flex-col p-4">{children}</main>
      <footer className="p-4 text-center text-sm text-muted font-bold">
        © 2025 PSE-React-Trainer. Alle Rechte vorbehalten.
      </footer>
    </div>
  );
};
