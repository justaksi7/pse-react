

// algorithm.ts
export interface Task {
  id: string;
  virtualDeadline: number;
  lag: number;
}

let totalWeight = 0;

export const generateEEVDFTasks = (taskCount: number = 5): Task[] => {
  const tasks: Task[] = [];

  for (let i = 0; i < taskCount; i++) {
    const lag = Math.floor(Math.random() * 8) + 2;
    const virtualDeadline = lag;

    tasks.push({
      id: `T${i + 1}`,
      virtualDeadline: parseFloat(virtualDeadline.toFixed(2)),
      lag,
    });
  }

  return tasks;
};


export function isTaskExecutable(task: Task, tasks: Task[]): boolean {
  // Check if task has lag > 0
  if (task.lag <= 0) {
    return false;
  }

  const minVirtualDeadline = Math.min(...tasks.map(t => t.virtualDeadline));
  
  if (task.virtualDeadline > minVirtualDeadline) {
    return false;
  }

  const tasksWithMinVD = tasks.filter(t => t.virtualDeadline === minVirtualDeadline);
  if (tasksWithMinVD.length > 1) {
    const smallestIdTask = tasksWithMinVD.reduce((prev, current) => 
      parseInt(prev.id.substring(1)) < parseInt(current.id.substring(1)) ? prev : current
    );
    return task.id === smallestIdTask.id;
  }

  return true;
}

export function verifyTaskValues(
  currentTask: Task,
  previousTasks: Task,
): boolean {
  if (currentTask.lag !== 0) {
    return false;
  }
    
  const expectedVD = previousTasks.virtualDeadline - previousTasks.lag;
  console.log(expectedVD);
  if (Math.abs(currentTask.virtualDeadline - expectedVD) > 0.01) { 
    return false;
  }

  return true;
}

export function verifyNonExecutedTasks(
  tasks: Task[],
  executedTaskId: string,
  previousVirtualDeadline: number
): boolean {
  const executedTask = tasks.find(t => t.id === executedTaskId);
  if (!executedTask) return false;
 console.log("loko")
  for (const task of tasks) {
    if (task.id === executedTaskId) continue;
  console.log(task.lag)
    if (task.lag <= 0) {
      return false;
        console.log("321")
    }
 

  }

  return true;
}



export function calculateScore(elapsedTime: number, attempts: number): number {
  const baseScore = 100;
  const timePenalty = elapsedTime * 0.5; // 0.5 points per second
  const attemptPenalty = attempts * 25;   // 25 points per wrong attempt
  const rawScore = baseScore - timePenalty - attemptPenalty;
  return Math.max(Math.round(rawScore), 0); // Ensure score is not negative
}
