import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import type { AnalysisResult } from '../analyze.ts';
import { renderJsonReport } from './json-reporter.ts';
import { renderMarkdownReport } from './markdown-reporter.ts';
import { renderMermaidGraph } from './mermaid-reporter.ts';

/** Files written to the output directory (contract, section 3.1). */
export const REPORT_FILES = ['report.json', 'report.md', 'graph.mmd'] as const;

/**
 * Writes `report.json`, `report.md` and `graph.mmd` to a directory, creating
 * it when needed.
 *
 * @param result - The analysis result.
 * @param outDirectory - Absolute path of the output directory.
 * @returns The absolute paths of the written files.
 */
export function writeReports(result: AnalysisResult, outDirectory: string): string[] {
  mkdirSync(outDirectory, { recursive: true });
  const contents: Record<(typeof REPORT_FILES)[number], string> = {
    'report.json': renderJsonReport(result),
    'report.md': renderMarkdownReport(result),
    'graph.mmd': renderMermaidGraph(result),
  };
  return REPORT_FILES.map((fileName) => {
    const filePath = path.join(outDirectory, fileName);
    writeFileSync(filePath, contents[fileName], 'utf8');
    return filePath;
  });
}
