import React from "react";

interface Task {
  id: string;
  
}

interface Step {
  time: number;
  taskId: string;
}

export function GanttChart({
  stepHistory,
  tasks,
}: {
  stepHistory: Step[];
  tasks: Task[];
}) {
  const rowHeight = 30;
  const stepWidth = 20;

  const chartWidth = 1.5 * stepWidth;

  const colors = [
    "#000000", 
    "#4B5563", 
    "#6B7280", 
    "#9CA3AF",
    "#D1D5DB", 
    "#374151", 
  ];

  const taskColorMap = tasks.reduce<Record<string, string>>((acc, task, idx) => {
    acc[task.id] = colors[idx % colors.length];
    return acc;
  }, {});

  return (
    <div className="mt-5 font-mono">
      <div className="flex">
        <div
          className="pr-2 border-r border-gray-400 box-border"
          style={{ width: 60 }}
        >
          {tasks.map((task) => (
            <div
              key={task.id}
              className="h-[30px] leading-[30px] border-b border-gray-200 font-bold"
            >
              {task.id}
            </div>
          ))}
        </div>
        <div style={{ width: chartWidth }}>
          {tasks.map((task) => {
            const steps = stepHistory
              .filter((s) => s.taskId === task.id)
              .map((s) => s.time);

            return (
              <div
                key={task.id}
                className="relative h-[30px] border-b border-gray-200"
              >
                {steps.map((step) => (
                  <div
                    key={step}
                    title={`Task ${task.id} bei Schritt ${step}`}
                    className="absolute top-[2px] rounded-sm box-border"
                    style={{
                      left: step / 100 * stepWidth,
                      width: stepWidth - 2,
                      height: rowHeight - 4,
                      backgroundColor: taskColorMap[task.id],
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
