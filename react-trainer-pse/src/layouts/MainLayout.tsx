import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { useFetchMarkdown } from "../hooks/useFetchMarkdown";

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
    const [showExplanation, setShowExplanation] = useState(false);
    const markdown=useFetchMarkdown(showExplanation);
    const toggleExplanation = () => {
        setShowExplanation(prev => !prev);
    };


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