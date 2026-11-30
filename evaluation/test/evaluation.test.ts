import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { describeEnvironment } from '../src/environment.ts';
import { evaluateStore } from '../src/evaluate-store.ts';
import { runEvaluation, type EvaluationReport } from '../src/evaluate.ts';
import { parseGroundTruth } from '../src/ground-truth.ts';
import { formatRatio, renderEvaluationMarkdown } from '../src/render-markdown.ts';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

describe('parseGroundTruth', () => {
  it('accepts the format of section 2.8', () => {
    expect(
      parseGroundTruth(
        { fixture: 'x', antiPatterns: [{ type: 'no-versioning', microfrontends: ['cart'] }] },
        'x',
      ),
    ).toEqual({
      fixture: 'x',
      antiPatterns: [{ type: 'no-versioning', microfrontends: ['cart'] }],
    });
  });

  it.each([
    [[], 'expected { "fixture"'],
    [{ fixture: 'x' }, 'expected { "fixture"'],
    [
      { fixture: 'x', antiPatterns: [{ type: 1, microfrontends: [] }] },
      'antiPatterns[0]: expected',
    ],
    [
      { fixture: 'x', antiPatterns: [{ type: 'a', microfrontends: [2] }] },
      'antiPatterns[0]: expected',
    ],
    [{ fixture: 'x', antiPatterns: ['a'] }, 'antiPatterns[0]: expected'],
    [
      { fixture: 'x', antiPatterns: [{ type: 'a', microfrontends: ['b', 'a'] }] },
      'sorted alphabetically',
    ],
  ])('rejects %j', (data, message) => {
    expect(() => parseGroundTruth(data, 'g.json')).toThrow(message);
  });
});

describe('formatRatio', () => {
  it('prints N/A, or two decimals and a percentage with a decimal comma', () => {
    expect(formatRatio('N/A')).toBe('N/A');
    expect(formatRatio(1)).toBe('1,00 (100,0 %)');
    expect(formatRatio(2 / 3)).toBe('0,67 (66,7 %)');
  });
});

describe('evaluateStore', () => {
  it('measures every run and checks that the findings do not change', () => {
    const { evaluation } = evaluateStore({
      repoRoot: REPO_ROOT,
      store: 'store-antipatterns',
      runs: 2,
    });
    expect(evaluation.timing.samplesMs).toHaveLength(2);
    expect(evaluation.isDeterministic).toBe(true);
    expect(evaluation.storePath).toBe('fixtures/store-antipatterns');
  });

  it('needs at least one run', () => {
    expect(() => evaluateStore({ repoRoot: REPO_ROOT, store: 'store-clean', runs: 0 })).toThrow(
      RangeError,
    );
  });
});

describe('runEvaluation', () => {
  const outDirectory = mkdtempSync(path.join(tmpdir(), 'mfe-smells-evaluation-'));
  const report = runEvaluation({ repoRoot: REPO_ROOT, outDirectory, runs: 2 });

  it('writes every file of docs/results', () => {
    for (const file of ['evaluation.json', 'evaluation.md']) {
      expect(existsSync(path.join(outDirectory, file))).toBe(true);
    }
    for (const store of ['store-clean', 'store-antipatterns']) {
      for (const file of ['report.json', 'report.md', 'graph.mmd']) {
        expect(existsSync(path.join(outDirectory, store, file))).toBe(true);
      }
    }
    const written = JSON.parse(
      readFileSync(path.join(outDirectory, 'evaluation.json'), 'utf8'),
    ) as EvaluationReport;
    expect(written.parameters).toEqual({ hubThreshold: 3, runsPerStore: 2 });
  });

  it('reports the real comparison of both stores with their ground truth', () => {
    const [clean, antipatterns] = report.stores;
    expect(clean?.counts).toEqual({ truePositives: 0, falsePositives: 0, falseNegatives: 0 });
    expect(clean?.precision).toBe('N/A');
    expect(antipatterns?.counts).toEqual({
      truePositives: 3,
      falsePositives: 0,
      falseNegatives: 0,
    });
    expect(report.total.precision).toBe(1);
    expect(report.total.recall).toBe(1);
  });

  it('renders the Spanish summary with metrics, environment and limitations', () => {
    const markdown = readFileSync(path.join(outDirectory, 'evaluation.md'), 'utf8');
    for (const text of [
      '## Tienda `store-clean`',
      '## Total',
      '## Qué significa cada métrica',
      '## Limitaciones',
      'Los anti-patrones son sintéticos',
      'El umbral del hub es provisional',
      'no se generalizan a proyectos reales',
      describeEnvironment().cpu.model,
    ]) {
      expect(markdown).toContain(text);
    }
  });

  it('lists every discrepancy with the ground truth when there is one', () => {
    const withMiss: EvaluationReport = {
      ...report,
      stores: report.stores.map((store) => ({
        ...store,
        match: {
          ...store.match,
          falsePositives: [{ type: 'no-versioning', microfrontends: ['common'] }],
          falseNegatives: [{ type: 'hub-like-dependency', microfrontends: ['account'] }],
        },
      })),
    };
    const markdown = renderEvaluationMarkdown(withMiss);
    expect(markdown).toContain('- `store-clean`, falsa alarma: `no-versioning` (common)');
    expect(markdown).toContain('omisión: `hub-like-dependency` (account)');
  });
});
