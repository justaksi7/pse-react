import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import {useLocation} from "react-router-dom";

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
    const [showExplanation, setShowExplanation] = useState(false);
    const [markdown, setMarkdown] = useState('');
    const location = useLocation();
  
    const toggleExplanation = () => {
      setShowExplanation(prev => !prev);
    };
  
    useEffect(() => {
        if (showExplanation) {
          const pathSegment = location.pathname.split("/")[1] || "home";
          console.log("Aktuelle Seite:", pathSegment);
      
          fetch(`/${pathSegment}.md`)
            .then((res) => res.ok ? res.text() : Promise.reject("Datei nicht gefunden"))
            .then((data) => setMarkdown(data))
            .catch((err) => {
              console.error(err);
              setMarkdown("# Keine Erklärung verfügbar.");
            });
        }
      }, [showExplanation, location]);
      
  

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <header className="p-4 bg-accent flex items-center">
                <a href="/" className="text-xl font-bold">
                    PSE-React-Trainer
                </a>
                <div className="flex-1"></div>
            </header>
            <main>
                {children}
            </main>
            <footer>
                <button className="toggle-explanation" onClick={toggleExplanation}>
                    {showExplanation ? 'Erklärung Verbergen' : 'Aufgabe Erklären'}
                </button>

                {showExplanation && (
                    <div className="explanation">
                        <h3>Erklärung</h3>
                        <ReactMarkdown>{markdown}</ReactMarkdown>
                    </div>
                )}
            </footer>
        </div>
    );
};