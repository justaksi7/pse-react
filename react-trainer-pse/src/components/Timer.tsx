import { useEffect, useState } from "react";

interface TimerProps {
  onTick?: (seconds: number) => void;
  onComplete?: () => void;
  duration?: number;
  startValue?: number;
}

export default function Timer({
  onTick,
  onComplete,
  duration,
  startValue = 0,
}: TimerProps) {
  const [seconds, setSeconds] = useState<number>(startValue);

  useEffect(() => {
    setSeconds(startValue); // Reset seconds whenever startValue changes

    const interval = setInterval(() => {
      setSeconds(prev => {
        const next = prev + 1;

        if (duration && next >= duration) {
          clearInterval(interval);
          onComplete?.();
        }

        onTick?.(next);
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [startValue, duration, onComplete, onTick]); // Add startValue in dependencies to reset timer

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return <span className="timer-display">{formatTime(seconds)}</span>;
}
