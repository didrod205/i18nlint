/** Deterministic scoring & grading. */

import type { Issue } from "./types.js";

export function gradeFor(score: number): string {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

export function coverageOf(referenceKeys: number, translatedKeys: number): number {
  if (referenceKeys <= 0) return 100;
  return Math.round((translatedKeys / referenceKeys) * 100);
}

/**
 * Combine coverage with correctness penalties into a 0–100 score.
 * Critical issues (broken placeholders / incomplete plurals) are weighted as
 * heavily as a missing key; minor warnings at half that.
 */
export function scoreLocale(
  referenceKeys: number,
  translatedKeys: number,
  issues: Issue[],
): number {
  const coverage = coverageOf(referenceKeys, translatedKeys);
  const denom = Math.max(referenceKeys, 1);
  let critical = 0;
  let minor = 0;
  for (const i of issues) {
    if (i.rule === "missing-keys") continue; // already reflected in coverage
    if (i.severity === "error") critical++;
    else if (i.severity === "warning") minor++;
  }
  const penalty = (critical / denom) * 100 + (minor / denom) * 50;
  return Math.max(0, Math.min(100, Math.round(coverage - penalty)));
}
