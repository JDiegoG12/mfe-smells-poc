import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { buildJsonReport, renderJsonReport } from '../src/reporters/json-reporter.ts';
import { renderMarkdownReport } from '../src/reporters/markdown-reporter.ts';
import { renderMermaidGraph } from '../src/reporters/mermaid-reporter.ts';
import { writeReports } from '../src/reporters/write-reports.ts';
import { TOOL_VERSION } from '../src/version.ts';
import { analyzeProject, makeTemporaryDirectory } from './helpers.ts';

describe('json reporter', () => {
  const report = buildJsonReport(analyzeProject('direct-cycle'));

  it('follows the shape of section 3.5', () => {
    expect(Object.keys(report)).toEqual([
      'tool',
      'toolVersion',
      'analyzedPath',
      'analyzedAt',
      'durationMs',
      'parameters',
      'microfrontends',
      'edges',
      'findings',
      'warnings',
    ]);
    expect(report).toMatchObject({
      tool: 'mfe-smells',
      toolVersion: TOOL_VERSION,
      parameters: { hubThreshold: 3 },
    });
    expect(new Date(report.analyzedAt).toISOString()).toBe(report.analyzedAt);
    expect(Object.keys(report.microfrontends[0] ?? {})).toEqual([
      'name',
      'version',
      'isHost',
      'exposes',
      'remotes',
      'shared',
      'remoteImports',
    ]);
  });

  it('keeps internal bookkeeping out and uses / in every path', () => {
    const text = renderJsonReport(analyzeProject('direct-cycle'));
    expect(text).not.toContain('"sources"');
    expect(text).not.toContain('"line": 6,\n        "url"');
    expect(text).not.toContain('\\\\');
    expect(text.endsWith('}\n')).toBe(true);
  });
});

describe('markdown reporter', () => {
  it('has the tables of micro frontends, edges, findings and warnings', () => {
    const markdown = renderMarkdownReport(analyzeProject('direct-cycle'));
    for (const heading of ['## Micro frontends', '## Edges', '## Findings', '## Warnings']) {
      expect(markdown).toContain(heading);
    }
    expect(markdown).toContain('| cyclic-dependency | a, b |');
    expect(markdown).toContain('- `b/src/use-a.tsx:3`: imports a/A (dynamic import)');
    expect(markdown).toContain('No warnings.');
  });

  it('says so when there are no edges, findings or warnings, and lists warnings when there are', () => {
    expect(renderMarkdownReport(analyzeProject('warnings'))).toContain('| unused-remote | shell |');
    const markdown = renderMarkdownReport(analyzeProject('acyclic'));
    expect(markdown).toContain('No anti-patterns found.');
    expect(markdown).toContain('| shell | 1.0.0 | yes | - | a, b | 2 |');
  });
});

describe('mermaid reporter', () => {
  it('draws a flowchart with cycle edges and finding nodes highlighted', () => {
    const graph = renderMermaidGraph(analyzeProject('indirect-cycle'));
    expect(graph.startsWith('flowchart LR\n')).toBe(true);
    expect(graph).toContain('mfe_shell["shell<br/>1.0.0 (host)"]');
    expect(graph).toContain('mfe_a -->|"B"| mfe_b');
    // Edges a->b, b->c and c->a are 0, 1 and 2; shell->a (3) is outside the cycle.
    expect(graph).toContain('linkStyle 0,1,2 stroke:#c0392b');
    expect(graph).toContain('classDef finding');
    expect(graph).toContain('class mfe_a,mfe_b,mfe_c finding');
    expect(graph).toContain('class mfe_shell host');
  });

  it('has no highlight lines when there is nothing to highlight', () => {
    const graph = renderMermaidGraph(analyzeProject('acyclic'));
    expect(graph).not.toContain('linkStyle');
    expect(graph).not.toContain('finding\n  class');
    expect(graph).not.toMatch(/class .* finding/);
  });

  it('labels a micro frontend without version', () => {
    expect(renderMermaidGraph(analyzeProject('versioning'))).toContain(
      'mfe_absent["absent<br/>no version"]',
    );
  });
});

describe('writeReports', () => {
  it('writes the three files, creating the directory', () => {
    const outDirectory = path.join(makeTemporaryDirectory(), 'nested', 'out');
    const written = writeReports(analyzeProject('acyclic'), outDirectory);
    expect(written.map((file) => path.basename(file))).toEqual([
      'report.json',
      'report.md',
      'graph.mmd',
    ]);
    expect(JSON.parse(readFileSync(path.join(outDirectory, 'report.json'), 'utf8'))).toMatchObject({
      analyzedPath: 'acyclic',
    });
  });
});
