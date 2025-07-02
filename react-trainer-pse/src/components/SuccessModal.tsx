import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Copy, RotateCcw, Plus, Trophy, Clock, CheckCircle } from "lucide-react";

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReset: () => void;
  onNewTask: () => void;
  successMessage: string;
  timeNeeded: string;
  score: number | null;
  taskToken?: string;
  onSaveScore?: (scoreData: { name: string; points: number }) => Promise<void>;
  showTokenShare?: boolean;
  leaderboardData?: { points: number }[]; // New prop for leaderboard
}

export const SuccessModal: React.FC<SuccessModalProps> = ({
  isOpen,
  onClose,
  onReset,
  onNewTask,
  successMessage,
  timeNeeded,
  score,
  taskToken,
  onSaveScore,
  showTokenShare = false,
  leaderboardData = [], // default empty array
}) => {
  const [showSaveScore, setShowSaveScore] = useState(false);
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleCopyToken = async () => {
    if (taskToken) {
      await navigator.clipboard.writeText(taskToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSaveScore = async () => {
    if (!name.trim() || score === null || !onSaveScore) return;
    
    setSaving(true);
    try {
      await onSaveScore({ name: name.trim(), points: score });
      setShowSaveScore(false);
      setName("");
    } catch (error) {
      console.error("Error saving score:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    onClose();
    onReset();
  };

  const handleNewTask = () => {
    onClose();
    onNewTask();
  };

  // Calculate the user's potential rank
  let userRank: number | null = null;
  if (showSaveScore && score !== null && leaderboardData.length > 0) {
    // Insert the user's score into a sorted copy of the leaderboard
    const sorted = [...leaderboardData.map(e => e.points), score].sort((a, b) => b - a);
    userRank = sorted.indexOf(score) + 1;
  }

  if (showSaveScore) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Save Your Score
            </DialogTitle>
            <DialogDescription>
              Enter your name to save your score to the leaderboard.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="text-sm font-medium">
                Your Name
              </label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1"
              />
            </div>

            {score !== null && (
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{score}</div>
                    <div className="text-sm text-muted-foreground">Points</div>
                    {userRank && (
                      <div className="mt-2 text-green-700 font-semibold text-sm">
                        Your current ranking: #{userRank}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSaveScore(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSaveScore} 
              disabled={!name.trim() || saving}
              className="min-w-[80px]"
            >
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-600">
            <CheckCircle className="h-6 w-6" />
            Task Completed!
          </DialogTitle>
          <DialogDescription>
            Congratulations! You've successfully completed the task.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Card>
            <CardContent className="pt-4">
              <div className="text-center space-y-2">
                <p className="text-lg font-medium">{successMessage}</p>
                
                <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{timeNeeded}</span>
                  </div>
                  {score !== null && (
                    <div className="flex items-center gap-1">
                      <Trophy className="h-4 w-4" />
                      <span>{score} points</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {showTokenShare && taskToken && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Share This Task</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <textarea
                      value={taskToken}
                      readOnly
                      rows={4}
                      className="w-full p-2 text-[12px] font-mono bg-muted border rounded-md resize-none"
                      style={{ wordBreak: 'break-all' }}
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyToken}
                    className="shrink-0 self-start"
                  >
                    {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Copy this token to share the exact same task with others.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <Separator />

        <DialogFooter className="flex-col sm:flex-col gap-2">
          <div className="flex gap-2 w-full">
            <Button variant="outline" onClick={handleReset} className="flex-1">
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Button variant="default" onClick={handleNewTask} className="flex-1">
              <Plus className="h-4 w-4 mr-2" />
              New Task
            </Button>
          </div>
          {onSaveScore && score !== null && (
            <Button 
              variant="secondary" 
              onClick={() => setShowSaveScore(true)}
              className="w-full"
            >
              <Trophy className="h-4 w-4 mr-2" />
              Save Score
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
