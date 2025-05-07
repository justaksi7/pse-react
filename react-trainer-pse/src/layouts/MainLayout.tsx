import { useState } from "react";

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
    const [showExplanation, setShowExplanation] = useState(false);  // State for toggling explanation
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
                    {showExplanation ? "Erklärung Verbergen" : "Aufgabe Erklären"}
                </button>

                {showExplanation && (
                    <div className="explanation">
                        <h3>Erklärung</h3>
                        <p>
                            This section explains the concepts behind the Banker's Algorithm...
                            {/* Add your explanation here */}
                        </p>
                    </div>
                )}
            </footer>
        </div>
    );
};