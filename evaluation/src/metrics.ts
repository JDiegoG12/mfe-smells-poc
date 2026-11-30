/**
 * Matching and metrics of the evaluation (contract, section 4). Everything
 * here is pure, so the edge cases (a denominator of 0) are easy to test.
 */

/** An anti-pattern as both the analyzer and `ground-truth.json` describe it. */
export interface AntiPatternEntry {
  /** Anti-pattern type, such as `cyclic-dependency`. */
  type: string;
  /** Micro frontends involved, sorted alphabetically. */
  microfrontends: string[];
}

/** The outcome of matching findings against the ground truth. */
export interface MatchResult {
  /** Findings with a partner in the ground truth (VP). */
  truePositives: AntiPatternEntry[];
  /** Findings without a partner (FP). */
  falsePositives: AntiPatternEntry[];
  /** Ground truth entries without a partner (FN). */
  falseNegatives: AntiPatternEntry[];
}

/** Counts of a match. */
export interface MatchCounts {
  /** True positives. */
  truePositives: number;
  /** False positives. */
  falsePositives: number;
  /** False negatives. */
  falseNegatives: number;
}

/**
 * A ratio that may be undefined. The contract requires `N/A`, never 0 nor
 * 100, when the denominator is 0.
 */
export type Ratio = number | 'N/A';

/** Value reported for a ratio whose denominator is 0. */
export const NOT_APPLICABLE = 'N/A';

/**
 * Builds the key two entries must share to match: the same type and the same
 * list of micro frontends, in the same order.
 *
 * @param entry - An anti-pattern entry.
 * @returns The matching key.
 */
function keyOf(entry: AntiPatternEntry): string {
  return `${entry.type}\u0000${entry.microfrontends.join('\u0000')}`;
}

/**
 * Matches findings against the ground truth. A finding is a true positive
 * when an unmatched ground truth entry has the same type and the same list
 * of micro frontends; each entry can be the partner of one finding only, so
 * a duplicated finding counts as a false positive.
 *
 * @param findings - What the analyzer found.
 * @param expected - The ground truth entries.
 * @returns True positives, false positives and false negatives.
 */
export function matchFindings(
  findings: readonly AntiPatternEntry[],
  expected: readonly AntiPatternEntry[],
): MatchResult {
  const unmatched = [...expected];
  const truePositives: AntiPatternEntry[] = [];
  const falsePositives: AntiPatternEntry[] = [];
  for (const finding of findings) {
    const partner = unmatched.findIndex((entry) => keyOf(entry) === keyOf(finding));
    if (partner === -1) {
      falsePositives.push(finding);
    } else {
      truePositives.push(finding);
      unmatched.splice(partner, 1);
    }
  }
  return { truePositives, falsePositives, falseNegatives: unmatched };
}

/**
 * Counts the entries of a match.
 *
 * @param match - A match result.
 * @returns Its counts.
 */
export function countMatch(match: MatchResult): MatchCounts {
  return {
    truePositives: match.truePositives.length,
    falsePositives: match.falsePositives.length,
    falseNegatives: match.falseNegatives.length,
  };
}

/**
 * Adds counts together, for the total over every store.
 *
 * @param counts - Counts of each store.
 * @returns Their sum.
 */
export function sumCounts(counts: readonly MatchCounts[]): MatchCounts {
  return counts.reduce(
    (total, current) => ({
      truePositives: total.truePositives + current.truePositives,
      falsePositives: total.falsePositives + current.falsePositives,
      falseNegatives: total.falseNegatives + current.falseNegatives,
    }),
    { truePositives: 0, falsePositives: 0, falseNegatives: 0 },
  );
}

/**
 * Divides, or returns `N/A` when the denominator is 0.
 *
 * @param numerator - The numerator.
 * @param denominator - The denominator.
 * @returns The ratio, or `N/A`.
 */
function ratio(numerator: number, denominator: number): Ratio {
  return denominator === 0 ? NOT_APPLICABLE : numerator / denominator;
}

/**
 * Precision: VP / (VP + FP), the share of findings that are real.
 *
 * @param counts - The counts.
 * @returns The precision, or `N/A` when there are no findings.
 */
export function precisionOf(counts: MatchCounts): Ratio {
  return ratio(counts.truePositives, counts.truePositives + counts.falsePositives);
}

/**
 * Recall: VP / (VP + FN), the share of real anti-patterns that were found.
 *
 * @param counts - The counts.
 * @returns The recall, or `N/A` when there is nothing to find.
 */
export function recallOf(counts: MatchCounts): Ratio {
  return ratio(counts.truePositives, counts.truePositives + counts.falseNegatives);
}

/** Summary of repeated time measurements. */
export interface TimingSummary {
  /** Every measurement, in milliseconds, in the order taken. */
  samplesMs: number[];
  /** Median, in milliseconds. */
  medianMs: number;
  /** Minimum, in milliseconds. */
  minMs: number;
  /** Maximum, in milliseconds. */
  maxMs: number;
}

/**
 * Summarises measurements with their median, minimum and maximum. The median
 * of an even number of samples is the mean of the two central ones.
 *
 * @param samplesMs - Measurements in milliseconds; at least one.
 * @returns The summary.
 * @throws {RangeError} when there are no samples.
 */
export function summarizeTimings(samplesMs: readonly number[]): TimingSummary {
  if (samplesMs.length === 0) {
    throw new RangeError('At least one time measurement is needed.');
  }
  const sorted = [...samplesMs].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  const upper = sorted[middle] ?? 0;
  const median = sorted.length % 2 === 0 ? ((sorted[middle - 1] ?? 0) + upper) / 2 : upper;
  return {
    samplesMs: [...samplesMs],
    // Rounded so the mean of two samples does not carry floating point noise.
    medianMs: Math.round(median * 100) / 100,
    minMs: sorted[0] ?? 0,
    maxMs: sorted.at(-1) ?? 0,
  };
}
