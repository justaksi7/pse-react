// algorithm.ts
export interface Task {
  id: string;
  arrivalTime: number;
  actualRuntime: number;
  weight: number;
  virtualDeadline: number;
  lag: number;
  vruntime: number;
  timeSlice: number;
}
 let totalWeight = 0;

export const generateEEVDFTasks = (taskCount: number = 5): Task[] => {
  const tasks: Task[] = [];


  for (let i = 0; i < taskCount; i++) {
    const vruntime = Math.floor(Math.random()*10);
    const arrivalTime = Math.floor(Math.random() * 11); // 0-10
    const weight = Math.floor(Math.random() * 3) + 1; // 1-3
    const actualRuntime= Math.floor(Math.random()*10);
    const timeSlice = Math.floor(Math.random()*30);
    const lag = vruntime - actualRuntime;
    const virtualDeadline = lag + actualRuntime;

    
    tasks.push({
      id: `T${i + 1}`,
      arrivalTime,
      actualRuntime,
      weight,
      virtualDeadline: parseFloat(virtualDeadline.toFixed(2)),
      lag,
      vruntime,
      timeSlice
    });
    
    totalWeight += weight;
  }

  return tasks;
};


const calculateVirtualDeadline = (task: Task, lag:number): number => {
  return lag + task.vruntime
};


const updateLag = (task: Task, vrun: number): number => {
  return vrun - task.actualRuntime
};

const updateVruntime = (task: Task): number => {
  return task.vruntime + task.actualRuntime/task.weight;
};



//export const validateOrder = (userOrder: string[], tasks: Task[]) {
  
//};


export const updateTaskMetrics = (task: Task): Task => {
  const newVruntime = updateVruntime(task)

  const newLag = updateLag(task,newVruntime);

  
  const newVD = calculateVirtualDeadline(task,newLag)

  return {
    ...task,
    vruntime: newVruntime,
    lag: newLag,
    virtualDeadline: parseFloat(newVD.toFixed(2)),
  };
};

export const isTaskExecutable = (taskList: Task[], taskId: string): boolean => {
  const task = taskList.find(t => t.id === taskId);
  if (!task) return false;

  const hasPositiveLag = taskList.some(t => t.lag > 0);

  if (hasPositiveLag) {
    const readyTasks = taskList.filter(t => t.lag > 0);
    const minVD = Math.min(...readyTasks.map(t => t.virtualDeadline));
    const bestCandidates = readyTasks.filter(t => t.virtualDeadline === minVD);
    const minVR = Math.min(...bestCandidates.map(t => t.vruntime));

    const final = bestCandidates
      .filter(t => t.vruntime === minVR)
      .sort((a, b) => a.id.localeCompare(b.id)); 

    return final.length > 0 && final[0].id === taskId;
  } else {
    // Kein positiver Lag – dann nimm den mit geringstem lag
    const minLag = Math.min(...taskList.map(t => t.lag));
    const lowestLagTasks = taskList.filter(t => t.lag === minLag);

    const final = lowestLagTasks.sort((a, b) => a.id.localeCompare(b.id));
    final.sort((a, b) => Number(a.id.replace(/\D/g, '')) - Number(b.id.replace(/\D/g, '')));
    return final.length > 0 && final[0].id === taskId;
  }
};

export function calculateScore(elapsedTime: number, attempts: number): number {
  const baseScore = 100;
  const timePenalty = elapsedTime * 0.5; // 0.5 points per second
  const attemptPenalty = attempts * 25;   // 25 points per wrong attempt
  const rawScore = baseScore - timePenalty - attemptPenalty;
  return Math.max(Math.round(rawScore), 0); // Ensure score is not negative
}
