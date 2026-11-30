import type { AnalysisResult } from '../analyze.ts';
import type { AnalysisWarning, Evidence, Finding } from '../model.ts';
import { TOOL_NAME, TOOL_VERSION } from '../version.ts';

/**
 * Renders `report.md`: a readable summary with the tables of micro frontends,
 * edges, findings and warnings (contract, section 3.6).
 *
 * @param result - The analysis result.
 * @returns The content of `report.md`.
 */
export function renderMarkdownReport(result: AnalysisResult): string {
  const sections = [
    `# ${TOOL_NAME} report: ${result.store.analyzedPath}`,
    summarySection(result),
    microFrontendsSection(result),
    edgesSection(result),
    findingsSection(result.findings),
    warningsSection(result.warnings),
  ];
  return `${sections.join('\n\n')}\n`;
}

/**
 * Renders the summary: tool, parameters and totals.
 *
 * @param result - The analysis result.
 * @returns The Markdown section.
 */
function summarySection(result: AnalysisResult): string {
  return [
    `- Tool: ${TOOL_NAME} ${TOOL_VERSION}`,
    `- Analyzed at: ${result.analyzedAt.toISOString()} (${String(result.durationMs)} ms)`,
    `- Hub threshold: ${String(result.parameters.hubThreshold)}`,
    `- Micro frontends: ${String(result.store.microFrontends.length)}, edges: ${String(result.graph.edges.length)}`,
    `- Findings: ${String(result.findings.length)}, warnings: ${String(result.warnings.length)}`,
  ].join('\n');
}

/**
 * Renders the table of micro frontends.
 *
 * @param result - The analysis result.
 * @returns The Markdown section.
 */
function microFrontendsSection(result: AnalysisResult): string {
  const rows = result.store.microFrontends.map((microFrontend) => [
    microFrontend.name,
    microFrontend.version ?? '(none)',
    microFrontend.isHost ? 'yes' : 'no',
    listOrDash(microFrontend.exposes.map((exposed) => exposed.name)),
    listOrDash(microFrontend.remotes.map((remote) => remote.name)),
    String(microFrontend.remoteImports.length),
  ]);
  return `## Micro frontends\n\n${table(['Name', 'Version', 'Host', 'Exposes', 'Remotes', 'Remote imports'], rows)}`;
}

/**
 * Renders the table of edges.
 *
 * @param result - The analysis result.
 * @returns The Markdown section.
 */
function edgesSection(result: AnalysisResult): string {
  if (result.graph.edges.length === 0) {
    return '## Edges\n\nNo edges.';
  }
  const rows = result.graph.edges.map((edge) => [edge.from, edge.to, edge.modules.join(', ')]);
  return `## Edges\n\n${table(['From', 'To', 'Modules'], rows)}`;
}

/**
 * Renders the findings, each with its evidence.
 *
 * @param findings - The findings.
 * @returns The Markdown section.
 */
function findingsSection(findings: Finding[]): string {
  if (findings.length === 0) {
    return '## Findings\n\nNo anti-patterns found.';
  }
  const rows = findings.map((finding) => [
    finding.type,
    finding.microfrontends.join(', '),
    finding.message,
  ]);
  const details = findings.map(
    (finding) =>
      `### ${finding.type}: ${finding.microfrontends.join(', ')}\n\n${evidenceList(finding.evidence)}`,
  );
  return [`## Findings\n\n${table(['Type', 'Micro frontends', 'Message'], rows)}`, ...details].join(
    '\n\n',
  );
}

/**
 * Renders the warnings table.
 *
 * @param warnings - The warnings.
 * @returns The Markdown section.
 */
function warningsSection(warnings: AnalysisWarning[]): string {
  if (warnings.length === 0) {
    return '## Warnings\n\nNo warnings.';
  }
  const rows = warnings.map((warning) => [
    warning.type,
    warning.microfrontend,
    warning.message,
    warning.evidence.map(location).join('<br>'),
  ]);
  return `## Warnings\n\n${table(['Type', 'Micro frontend', 'Message', 'Where'], rows)}`;
}

/**
 * Renders evidence as a bullet list.
 *
 * @param evidence - The evidence entries.
 * @returns The Markdown list.
 */
function evidenceList(evidence: Evidence[]): string {
  return evidence.map((entry) => `- \`${location(entry)}\`: ${entry.detail}`).join('\n');
}

/**
 * Formats an evidence location as `file:line`.
 *
 * @param entry - The evidence entry.
 * @returns The location.
 */
function location(entry: Evidence): string {
  return `${entry.file}:${String(entry.line)}`;
}

/**
 * Joins a list for a table cell, or returns a dash when it is empty.
 *
 * @param values - The values.
 * @returns The cell text.
 */
function listOrDash(values: string[]): string {
  return values.length === 0 ? '-' : values.join(', ');
}

/**
 * Renders a Markdown table, escaping pipes inside cells.
 *
 * @param headers - Column headers.
 * @param rows - Table rows.
 * @returns The Markdown table.
 */
function table(headers: string[], rows: string[][]): string {
  return [tableRow(headers), tableRow(headers.map(() => '---')), ...rows.map(tableRow)].join('\n');
}

/**
 * Renders one table row. Pipes inside a cell are escaped, since they would
 * otherwise split it.
 *
 * @param cells - The row's cells.
 * @returns The Markdown row.
 */
function tableRow(cells: string[]): string {
  return `| ${cells.map((cell) => cell.replaceAll('|', '\\|')).join(' | ')} |`;
}
