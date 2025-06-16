
export interface PageFrameState {
    frames: (number | null)[];
    pointer: number; // Für FIFO-Zeiger
  }
  
  export interface PagingValidationResult {
    expected: (number | null)[][];
    feedback: string[];
  }
  
  export function validateFIFO(
    accessSequence: number[],
    frameCount: number
  ): PagingValidationResult {
    const expected: (number | null)[][] = Array.from({ length: frameCount }, () =>
      Array.from({ length: accessSequence.length }, () => null)
    );
  
    const feedback: string[] = [];
    const frames: (number | null)[] = Array(frameCount).fill(null);
    let fifoPointer = 0;
  
    for (let step = 0; step < accessSequence.length; step++) {
      const page = accessSequence[step];
  
      const pageIndex = frames.indexOf(page);
      const isHit = pageIndex !== -1;
  
      if (!isHit) {
        // Miss: Seite muss ersetzt werden
        frames[fifoPointer] = page;
        fifoPointer = (fifoPointer + 1) % frameCount;
      }
  
      // Zustand aufzeichnen
      for (let i = 0; i < frameCount; i++) {
        expected[i][step] = frames[i];
      }
    }
  
    return { expected, feedback };
  }

  export function calculateNRUClass(R: boolean, M: boolean): number {
    if (!R && !M) return 0;
    if (!R && M) return 1;
    if (R && !M) return 2;
    return 3;
  }
  
  