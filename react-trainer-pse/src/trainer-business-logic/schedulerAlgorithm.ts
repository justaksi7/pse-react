

// algorithm.ts
export interface Task {
  id: string;
  virtualDeadline: number;
  lag: number;
  timeslice: number;
  exceeded: number;
}

export const generateEEVDFTasks = (taskCount: number = 5): Task[] => {
  const tasks: Task[] = [];

  for (let i = 0; i < taskCount; i++) {
    const lag = Math.floor(Math.random() * 8) + 2; // 2–9
    const exceeded = Math.floor(Math.random()*5)+1;
    const timeslice = Math.floor(Math.random() * 25) + 5; // 1–5
    const virtualDeadline = timeslice + lag;

    tasks.push({
      id: `T${i + 1}`,
      lag,
      timeslice,
      virtualDeadline: parseFloat(virtualDeadline.toFixed(2)),
      exceeded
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

export function isTaskEligible(task: Task): boolean {
  if (task.lag >=0){
    return true;
  }
  else{
    return false;
  }
}

export function verifyTaskValues(
  currentTask: Task,
  previousTask: Task,
): boolean {
  const expectedLag =  - previousTask.exceeded;
  if (Math.abs(currentTask.lag - expectedLag) > 0.01) {
        console.log(expectedLag);

    return false;
  }
    
  const expectedVD = previousTask.virtualDeadline - previousTask.exceeded - previousTask.lag;
  if (Math.abs(currentTask.virtualDeadline - expectedVD) > 0.01) { 
    console.log(expectedVD);
    console.log(previousTask.lag)
    return false;
  }

  return true;
}

export function verifyNonExecutedTasks(
  currentTasks: Task[],
  executedTaskId: string,
  previousTasks: Task[] // Changed parameter name to plural for clarity
): boolean {
  const executedTask = currentTasks.find(t => t.id === executedTaskId);
  if (!executedTask) return false;

  for (const currentTask of currentTasks) {
    if (currentTask.id === executedTaskId) continue;

    // Find the previous version of this task
    const previousTask = previousTasks.find(t => t.id === currentTask.id);
    if (!previousTask) continue; // or return false if you consider this an error

    // Lag should be reduced by the executed task's exceeded value
    const expectedLag = previousTask.lag + executedTask.exceeded;
    const expectedVd = previousTask.virtualDeadline + executedTask.exceeded;
    
    // Allow for floating point precision issues with toFixed(2)
    if (currentTask.lag < expectedLag) {
      console.log(`Task ${currentTask.id} has incorrect lag. Expected: ${expectedLag}, Actual: ${currentTask.lag}`);
      return false;
    }
       if (currentTask.virtualDeadline < expectedVd) {
      console.log(`Task ${currentTask.id} has incorrect VD. Expected: ${expectedVd}, Actual: ${currentTask.virtualDeadline}`);
      return false;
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


