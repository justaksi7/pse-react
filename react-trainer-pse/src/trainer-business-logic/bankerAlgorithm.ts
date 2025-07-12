export interface BankerTask {
  allocation: number[][];
  max: number[][];
  availableRes: number[];
  need: number[][];
  isSafe: boolean;
}

export const calculateNeed = (allocation: number[][], max: number[][]) => {
  return max.map((row, i) => row.map((val, j) => val - allocation[i][j]));
};

/**
 * Checks safety of the system given partial finish status of processes.
 * 
 * @param allocation current allocation matrix
 * @param max maximum demand matrix
 * @param available current available resources
 * @param finished boolean[] indicating which processes are finished already
 * @returns boolean - true if system is safe from this state
 */
export const checkSafeSequencePartial = (
  allocation: number[][],
  max: number[][],
  available: number[],
  finished: boolean[]
): boolean => {
  const need = calculateNeed(allocation, max);
  const work = [...available];
  const finish = finished.slice(); // copy input finished array

  let count = finish.filter(f => f).length; // how many finished
  const totalProcesses = allocation.length;

  while (count < totalProcesses) {
    let foundProcess = false;

    for (let i = 0; i < totalProcesses; i++) {
      if (!finish[i] && need[i].every((needRes, j) => needRes <= work[j])) {
        // This process can finish, release allocated resources
        for (let j = 0; j < work.length; j++) {
          work[j] += allocation[i][j];
        }
        finish[i] = true;
        foundProcess = true;
        count++;
      }
    }

    if (!foundProcess) break; // no progress, unsafe state
  }

  return count === totalProcesses;
};


export const checkSafeSequence = (
  allocation: number[][],
  max: number[][],
  available: number[]
): boolean => {
  const need = calculateNeed(allocation, max);
  const work = [...available];
  const finish = new Array(allocation.length).fill(false);
  
  let count = 0;
  while (count < allocation.length) {
    let found = false;
    for (let i = 0; i < allocation.length; i++) {
      if (!finish[i] && need[i].every((n, j) => n <= work[j])) {
        for (let j = 0; j < work.length; j++) {
          work[j] += allocation[i][j];
        }
        finish[i] = true;
        found = true;
        count++;
      }
    }
    if (!found) break;
  }
  
  return count === allocation.length;
};
  
export const generateBankerTask = (processCount: number, resourceCount: number): BankerTask =>  {
  //stopTimer(); // Stop any running timer before generation

  

  // 80% chance safe scenario, 20% chance unsafe
  const desiredSafe = Math.random() > 0.2;

  // Generate maxMatrix with random demands between 2 and 9
  const generatedMax = Array.from({ length: processCount }, () =>
      Array.from({ length: resourceCount }, () => Math.floor(Math.random() * 8) + 2)
  );

  // Generate allocationMatrix with random values <= maxMatrix
  const generatedAllocation = generatedMax.map(row =>
      row.map(maxVal => Math.floor(Math.random() * (maxVal + 1)))
  );

  // Compute total allocated per resource
  const totalAllocated = Array(resourceCount).fill(0);
  for (let i = 0; i < processCount; i++) {
      for (let j = 0; j < resourceCount; j++) {
          totalAllocated[j] += generatedAllocation[i][j];
      }
  }

  // Determine system resources
  const systemResources = Array(resourceCount);
  for (let j = 0; j < resourceCount; j++) {
      let maxDemandOnResource = 0;
      for (let i = 0; i < processCount; i++) {
          if (generatedMax[i][j] > maxDemandOnResource) {
              maxDemandOnResource = generatedMax[i][j];
          }
      }
      // Make system resources somewhat generous
      systemResources[j] = totalAllocated[j] + maxDemandOnResource + Math.floor(Math.random() * 3);
  }

  let generatedAvailable = systemResources.map((res, j) => res - totalAllocated[j]);

  function needOfProcess(p:number) {
      return generatedMax[p].map((m, idx) => m - generatedAllocation[p][idx]);
  }

  function processesThatCanComplete(avail: number[]): number[] {
    const result = [];
    for (let p = 0; p < processCount; p++) {
        const need = needOfProcess(p);
        if (need.every((n, idx) => n <= avail[idx])) {
            result.push(p);
        }
    }
    return result;
  }
  
  function canAnyProcessComplete(avail: number[]): boolean {
    return processesThatCanComplete(avail).length > 0;
  }

  if (desiredSafe) {
    // Ensure at least one process can complete
    if (!canAnyProcessComplete(generatedAvailable)) {
        // No process can complete yet: pick two processes and ensure at least one can complete
        const candidates: number[] = [];
        while (candidates.length < 2) {
            const p = Math.floor(Math.random() * processCount);
            if (!candidates.includes(p)) candidates.push(p);
        }
        // Adjust available so that at least one of these can complete
        // We'll ensure both can complete to have a choice, and then we'll reduce if needed
        for (const p of candidates) {
            const processNeed = needOfProcess(p);
            for (let j = 0; j < resourceCount; j++) {
                if (generatedAvailable[j] < processNeed[j]) {
                    generatedAvailable[j] = processNeed[j] + Math.floor(Math.random() * 2);
                }
            }
        }
    } else {
        // Already safe, at least one can complete. Possibly try to get multiple processes close.
        // This step is optional, but we leave it as is. We will handle the max-2-processes-later.
    }

      // Now ensure that no more than 2 processes can start.
      const completable = processesThatCanComplete(generatedAvailable);
      if (completable.length > 2) {
          // We have too many processes able to start.
          // Strategy: We'll try to "block" some of the extra completable processes by reducing available slightly.
          // Keep the first two completable processes intact, and block the others.
          //const keep = completable.slice(0, 2); 
          const block = completable.slice(2);

          // We'll do a controlled reduction: For each "block" process, find a resource that we can reduce so that it cannot complete anymore, without affecting the processes we want to keep.
          // To avoid messing the first two, we ensure that reducing resources doesn't block them.
          
          // We'll try each "block" process and reduce availability to just below their need for one resource.
          // We'll pick the first resource where the "block" process's need is currently met, and reduce it just below that need.
          const originalAvailable = generatedAvailable.slice();

          for (const p of block) {
              const bNeed = needOfProcess(p);
              let adjusted = false;
              for (let j = 0; j < resourceCount && !adjusted; j++) {
                  const required = bNeed[j];
                  if (generatedAvailable[j] >= required) {
                      // Try reducing this resource just below 'required'
                      const oldVal = generatedAvailable[j];
                      generatedAvailable[j] = Math.max(0, required - 1);

                      // Check if we still have at least one and no more than two completable processes
                      const newCompletable = processesThatCanComplete(generatedAvailable);
                      if (newCompletable.length === 0) {
                          // We broke safety, revert and try another resource
                          generatedAvailable[j] = oldVal;
                      } else if (newCompletable.length > 2) {
                          // Still too many, but we proceed. We might fix others too.
                          adjusted = true; 
                      } else {
                          // We have <= 2 completable after this change. Perfect.
                          adjusted = true;
                      }
                  }
              }
          }

          // Double check the final count:
          let finalCompletable = processesThatCanComplete(generatedAvailable);
          // If we accidentally ended up with more than 2 again, do another pass of small reductions
          // or if we ended up with none, revert to original and try a different strategy.
          let attempts = 0;
          while ((finalCompletable.length > 2 || finalCompletable.length === 0) && attempts < 10) {
              if (finalCompletable.length === 0) {
                  // Revert and try a different approach:
                  generatedAvailable = originalAvailable.slice();
                  // Try just blocking randomly by reducing a random resource by 1 until we get 2 or fewer
                  // This is a fallback method
                  while (processesThatCanComplete(generatedAvailable).length > 2) {
                      for (let j = 0; j < resourceCount; j++) {
                          if (generatedAvailable[j] > 0) {
                              generatedAvailable[j]--;
                              if (processesThatCanComplete(generatedAvailable).length <= 2 
                                  && processesThatCanComplete(generatedAvailable).length > 0) {
                                  break;
                              }
                          }
                      }
                  }
              } else {
                  // More than 2 completable, reduce some resource by 1 and recheck
                  for (let j = 0; j < resourceCount; j++) {
                      if (generatedAvailable[j] > 0) {
                          generatedAvailable[j]--;
                          finalCompletable = processesThatCanComplete(generatedAvailable);
                          if (finalCompletable.length <= 2 && finalCompletable.length > 0) {
                              break;
                          }
                      }
                  }
              }
              finalCompletable = processesThatCanComplete(generatedAvailable);
              attempts++;
          }

          // If after all attempts still no good scenario, we leave as is. 
          // Probability is low after several adjustments.
      }

      // Ensure still safe after adjustments:
      if (!canAnyProcessComplete(generatedAvailable)) {
          // If we broke safety inadvertently, restore minimal safety:
          // Just pick one process and ensure it can complete
          const p = Math.floor(Math.random() * processCount);
          const pNeed = needOfProcess(p);
          for (let j = 0; j < resourceCount; j++) {
              if (generatedAvailable[j] < pNeed[j]) {
                  generatedAvailable[j] = pNeed[j];
              }
          }
      }
  } else {
      // UNSAFE scenario adjustments
      // Make sure no process can complete
      const p = Math.floor(Math.random() * processCount);
      const need = needOfProcess(p);

      for (let j = 0; j < resourceCount; j++) {
          let val = need[j] - 1;
          if (val < 0) {
              val = Math.max(0, generatedAvailable[j] - Math.floor(Math.random() * 2));
          }
          generatedAvailable[j] = Math.max(0, val);
      }

      // Double-check no process can complete
      const stillCompletable = processesThatCanComplete(generatedAvailable);
      if (stillCompletable.length > 0) {
          // Reduce some resources further
          for (let j = 0; j < resourceCount; j++) {
              if (Math.random() > 0.5 && generatedAvailable[j] > 0) {
                  generatedAvailable[j] = Math.max(0, generatedAvailable[j] - 1);
              }
          }
      }
  }

 
    // Create and return the task object
    const needMatrix = calculateNeed(generatedAllocation, generatedMax);
    const isSafeTask = checkSafeSequence(generatedAllocation, generatedMax, generatedAvailable);
  
    const task: BankerTask = {
      allocation: generatedAllocation,
      max: generatedMax,
      availableRes: generatedAvailable,
      need: needMatrix,
      isSafe: isSafeTask,
    };
  
    return task;

 
  };

// Add score calculation utility similar to memory mapping
export function calculateScore(elapsedTime: number, attempts: number): number {
  const baseScore = 100;
  const timePenalty = elapsedTime * 0.5; // 0.5 points per second
  const attemptPenalty = attempts * 25;   // 25 points per wrong attempt
  const rawScore = baseScore - timePenalty - attemptPenalty;
  return Math.max(Math.round(rawScore), 0); // Ensure score is not negative
}