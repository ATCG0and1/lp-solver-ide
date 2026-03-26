export function clampStepIndex(stepIndex: number, maxStepIndex: number) {
  if (maxStepIndex <= 0) {
    return 0;
  }

  return Math.min(Math.max(stepIndex, 0), maxStepIndex);
}
