import React, { useState } from "react";
import Timer from "./Timer";
import MarkdownViewer from "./MarkdownViewer";
import { useFetchMarkdown } from "../hooks/useFetchMarkdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface HeaderProps {
  onReset: () => void;
  onNewTask: () => void;
  elapsedTime: number;
}

const Header: React.FC<HeaderProps> = ({ onReset, onNewTask, elapsedTime }) => {
  const [showExplanation, setShowExplanation] = useState(false);
  const markdown = useFetchMarkdown(showExplanation);

  return (
    <Card className="w-full mb-6 shadow-md bg-muted">
      <CardContent className="p-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <a href="/" className="text-2xl font-bold tracking-tight text-primary hover:underline">
            PSE-React-Trainer
          </a>
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <span className="text-muted-foreground font-mono">
              Time: <Timer onTick={() => {}} startValue={elapsedTime} />
            </span>
            <Button variant="default" onClick={onReset}>
              Reset Task
            </Button>
            <Button
              variant="default"
              onClick={() => setShowExplanation((prev) => !prev)}
            >
              {showExplanation ? "Hide explanation" : "Show explanation"}
            </Button>
            <Button variant="default" onClick={onNewTask}>New Task</Button>
          </div>
        </div>
        {showExplanation && (
          <>
            <Separator className="my-4" />
            <div className="bg-muted rounded-md p-4">
              <h3 className="text-lg font-semibold mb-2">Erklärung</h3>
              <MarkdownViewer markdown={markdown} />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default Header;