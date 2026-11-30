import { describe, expect, it } from 'vitest';

import {
  countMatch,
  matchFindings,
  NOT_APPLICABLE,
  precisionOf,
  recallOf,
  sumCounts,
  summarizeTimings,
  type AntiPatternEntry,
} from '../src/metrics.ts';

const cycle: AntiPatternEntry = { type: 'cyclic-dependency', microfrontends: ['cart', 'catalog'] };
const hub: AntiPatternEntry = { type: 'hub-like-dependency', microfrontends: ['account'] };
const versioning: AntiPatternEntry = { type: 'no-versioning', microfrontends: ['cart'] };

describe('matchFindings', () => {
  it('counts every finding with a partner as a true positive', () => {
    const match = matchFindings([cycle, hub, versioning], [versioning, cycle, hub]);
    expect(countMatch(match)).toEqual({ truePositives: 3, falsePositives: 0, falseNegatives: 0 });
  });

  it('separates false positives and false negatives', () => {
    const match = matchFindings(
      [cycle, { type: 'no-versioning', microfrontends: ['catalog'] }],
      [cycle, hub],
    );
    expect(match.truePositives).toEqual([cycle]);
    expect(match.falsePositives).toEqual([{ type: 'no-versioning', microfrontends: ['catalog'] }]);
    expect(match.falseNegatives).toEqual([hub]);
  });

  it('needs the same type and the same list of micro frontends', () => {
    const wrongType = { type: 'hub-like-dependency', microfrontends: ['cart', 'catalog'] };
    const subset = { type: 'cyclic-dependency', microfrontends: ['cart'] };
    expect(countMatch(matchFindings([wrongType, subset], [cycle]))).toEqual({
      truePositives: 0,
      falsePositives: 2,
      falseNegatives: 1,
    });
  });

  it('pairs each expected entry with one finding only', () => {
    expect(countMatch(matchFindings([cycle, cycle], [cycle]))).toEqual({
      truePositives: 1,
      falsePositives: 1,
      falseNegatives: 0,
    });
  });
});

describe('precision and recall', () => {
  it('divide when the denominators are positive', () => {
    const counts = { truePositives: 3, falsePositives: 1, falseNegatives: 2 };
    expect(precisionOf(counts)).toBe(0.75);
    expect(recallOf(counts)).toBe(0.6);
  });

  it('are N/A, never 0 nor 1, when there is nothing found and nothing to find', () => {
    const empty = { truePositives: 0, falsePositives: 0, falseNegatives: 0 };
    expect(precisionOf(empty)).toBe(NOT_APPLICABLE);
    expect(recallOf(empty)).toBe(NOT_APPLICABLE);
  });

  it('keep the other metric defined when only one denominator is 0', () => {
    const onlyMissed = { truePositives: 0, falsePositives: 0, falseNegatives: 2 };
    expect(precisionOf(onlyMissed)).toBe(NOT_APPLICABLE);
    expect(recallOf(onlyMissed)).toBe(0);
    const onlyFalseAlarms = { truePositives: 0, falsePositives: 2, falseNegatives: 0 };
    expect(precisionOf(onlyFalseAlarms)).toBe(0);
    expect(recallOf(onlyFalseAlarms)).toBe(NOT_APPLICABLE);
  });

  it('add up counts over stores', () => {
    expect(
      sumCounts([
        { truePositives: 0, falsePositives: 0, falseNegatives: 0 },
        { truePositives: 3, falsePositives: 1, falseNegatives: 2 },
      ]),
    ).toEqual({ truePositives: 3, falsePositives: 1, falseNegatives: 2 });
    expect(sumCounts([])).toEqual({ truePositives: 0, falsePositives: 0, falseNegatives: 0 });
  });
});

describe('summarizeTimings', () => {
  it('reports the median of an odd number of samples, the minimum and the maximum', () => {
    expect(summarizeTimings([30, 10, 20])).toEqual({
      samplesMs: [30, 10, 20],
      medianMs: 20,
      minMs: 10,
      maxMs: 30,
    });
  });

  it('averages the two central samples of an even number, without floating point noise', () => {
    expect(summarizeTimings([35.18, 35.8, 1, 100]).medianMs).toBe(35.49);
  });

  it('rejects an empty list', () => {
    expect(() => summarizeTimings([])).toThrow(RangeError);
  });
});
