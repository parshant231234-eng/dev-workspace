export interface JobHandle {
  stop: () => void;
}

/**
 * Registers background maintenance timers (inventory reservation sweeps / cache pruning).
 * Avoids dangling open handles during Vitest test runs.
 */
export function startBackgroundJobs(): JobHandle {
  const intervalMs = 15 * 60 * 1000;
  const timer = setInterval(() => {
    // Reserved for expired stock reservation sweep when Block B3 order holds are active.
  }, intervalMs);
  timer.unref();

  return {
    stop: () => clearInterval(timer),
  };
}
