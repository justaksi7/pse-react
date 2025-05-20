export interface MemoryMappingTask {
  pageSize: number;
  virtualAddresses: number[];
  frameCount: number;
  correctMappings: number[];
}

export function generateMemoryMappingTask(
  frameCount: number = 4,
  addressCount: number = 5
): MemoryMappingTask {
  const pageSizeOptions = [64, 128, 256, 512];
  const pageSize = pageSizeOptions[
    Math.floor(Math.random() * pageSizeOptions.length)
  ];
  const virtualAddresses = Array.from({ length: addressCount }, () =>
    Math.floor(Math.random() * pageSize * frameCount)
  );
  const correctMappings = virtualAddresses.map((addr) =>
    Math.floor(addr / pageSize)
  );
  return { pageSize, virtualAddresses, frameCount, correctMappings };
}

export function calculateScore(elapsedTime: number, attempts: number): number {
  const baseScore = 100;
  const timePenalty = elapsedTime * 0.5; // 0.5 points per second
  const attemptPenalty = attempts * 25;   // 25 points per wrong attempt
  const rawScore = baseScore - timePenalty - attemptPenalty;
  return Math.max(Math.round(rawScore), 0); // Ensure score is not negative
}