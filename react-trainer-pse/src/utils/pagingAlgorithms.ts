
export interface PageFrameState {
  frames: (number | null)[];
  pointer: number; // Für FIFO-Zeiger
}

export interface FrameMeta {
  page: number | null;
  R: boolean;
  M: boolean;
}

export interface PagingValidationResult {
  expected: (number | null)[][];
  feedback: string[];
  pageFaults?: number;
  metaHistory?: FrameMeta[][];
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
  let pageFaults = 0;

  for (let step = 0; step < accessSequence.length; step++) {
    const page = accessSequence[step];
    const pageIndex = frames.indexOf(page);
    const isHit = pageIndex !== -1;

    if (!isHit) {
      frames[fifoPointer] = page;
      fifoPointer = (fifoPointer + 1) % frameCount;
      pageFaults++;
    }

    for (let i = 0; i < frameCount; i++) {
      expected[i][step] = frames[i];
    }
  }

  return { expected, feedback, pageFaults };
}

type Access = { page: number; write: boolean };
export const generateAccessSequence = (length: number, maxPage: number): Access[] => {
  return Array.from({ length }, () => ({
    page: Math.floor(Math.random() * maxPage),
    write: Math.random() < 0.5,
  }));
};

export function calculateNRUClass(R: boolean, M: boolean): number {
  if (!R && !M) return 0;
  if (!R && M) return 1;
  if (R && !M) return 2;
  return 3;
}

export function validateNRU(
  accessSequence: { page: number; write: boolean }[],
  frameCount: number,
  initialFrames: FrameMeta[]
): PagingValidationResult {
  const expected: (number | null)[][] = Array.from({ length: frameCount }, () =>
    Array(accessSequence.length).fill(null)
  );

  const feedback: string[] = [];
  const frames: FrameMeta[] = initialFrames.map(f => ({ ...f }));
  const metaHistory: FrameMeta[][] = [];
  let pageFaults = 0;

  for (let step = 0; step < accessSequence.length; step++) {
    // Reset zuerst (vor Zugriff auf Schritt 4, 8, ...)
    if (step > 0 && step % 4 === 0) {
      for (const f of frames) f.R = false;
      feedback.push(`R-Bits wurden in Schritt ${step + 1} zurückgesetzt.`);
    }

    const { page, write } = accessSequence[step];
    const pageInFrames = frames.find(f => f.page === page);

    if (pageInFrames) {
      pageInFrames.R = true;
      if (write) pageInFrames.M = true;

      feedback.push(
        `Schritt ${step + 1}: Seite ${page} ist bereits im Speicher → R=1 gesetzt${write ? ", M=1 (Schreibzugriff)" : " (Lesezugriff)"}.`
      );
    } else {
      pageFaults++;

      const classes = [[], [], [], []] as number[][];

      for (let i = 0; i < frames.length; i++) {
        const f = frames[i];
        if (f.page !== null) {
          const klasse = calculateNRUClass(f.R, f.M);
          classes[klasse].push(i);
        } else {
          classes[0].push(i);
        }
      }

      let targetIndex = -1;
      let usedClass = -1;

      for (let i = 0; i < 4; i++) {
        if (classes[i].length > 0) {
          targetIndex = classes[i][0];
          usedClass = i;
          break;
        }
      }

      if (targetIndex !== -1) {
        const replacedPage = frames[targetIndex].page;
        frames[targetIndex] = {
          page,
          R: true,
          M: write,
        };

        feedback.push(
          `Schritt ${step + 1}: Seite ${page} ersetzt Seite ${replacedPage ?? "-"} in Frame ${targetIndex + 1} (Klasse ${usedClass}).`
        );
      } else {
        feedback.push(`Schritt ${step + 1}: Kein Frame verfügbar zur Ersetzung – sollte nicht vorkommen.`);
      }
    }

    for (let i = 0; i < frameCount; i++) {
      expected[i][step] = frames[i].page;
    }
    metaHistory.push(frames.map(f => ({ ...f })));
  }

  return { expected, feedback, pageFaults, metaHistory };
}

export function calculateScore(elapsedTime: number, attempts: number): number {
  const baseScore = 100;
  const timePenalty = elapsedTime * 0.5; // 0.5 points per second
  const attemptPenalty = attempts * 25;   // 25 points per wrong attempt
  const rawScore = baseScore - timePenalty - attemptPenalty;
  return Math.max(Math.round(rawScore), 0); // Ensure score is not negative
}


