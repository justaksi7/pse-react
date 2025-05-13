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