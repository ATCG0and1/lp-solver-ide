export function clampStepIndex(stepIndex: number, maxStepIndex: number) {
  if (!Number.isFinite(stepIndex) || !Number.isFinite(maxStepIndex) || maxStepIndex <= 0) {
    return 0;
  }

  return Math.min(Math.max(Math.trunc(stepIndex), 0), Math.trunc(maxStepIndex));
}
