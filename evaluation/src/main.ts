import path from 'node:path';

import { runEvaluation } from './evaluate.ts';
import { formatRatio } from './render-markdown.ts';

/** Repository root, two levels above this file. */
const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

/** Where the evaluation writes its results (contract, section 4). */
const OUT_DIRECTORY = path.join(REPO_ROOT, 'docs', 'results');

const report = runEvaluation({ repoRoot: REPO_ROOT, outDirectory: OUT_DIRECTORY });

for (const store of report.stores) {
  const { truePositives, falsePositives, falseNegatives } = store.counts;
  console.log(
    `${store.store}: VP ${String(truePositives)}, FP ${String(falsePositives)}, FN ${String(falseNegatives)}, ` +
      `precision ${formatRatio(store.precision)}, recall ${formatRatio(store.recall)}, ` +
      `median ${String(store.timing.medianMs)} ms`,
  );
}
console.log(
  `total: precision ${formatRatio(report.total.precision)}, recall ${formatRatio(report.total.recall)}`,
);
console.log('Results written to docs/results');
