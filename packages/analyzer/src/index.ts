/**
 * Library entry point of the analyzer: the same analysis the command line
 * runs, for programs such as the evaluation script.
 */
export { AnalysisError } from './analysis-error.ts';
export { analyzeStore, type AnalysisResult, type AnalyzeOptions } from './analyze.ts';
export {
  buildDependencyGraph,
  stronglyConnectedComponents,
  type DependencyGraph,
} from './graph.ts';
export * from './model.ts';
export { buildJsonReport, renderJsonReport, type JsonReport } from './reporters/json-reporter.ts';
export { renderMarkdownReport } from './reporters/markdown-reporter.ts';
export { renderMermaidGraph } from './reporters/mermaid-reporter.ts';
export { writeReports } from './reporters/write-reports.ts';
export { DEFAULT_RULES, type Rule, type RuleContext } from './rules/index.ts';
export { EXIT_CODES, runCli, type CliEnvironment } from './cli/run-cli.ts';
export { TOOL_NAME, TOOL_VERSION } from './version.ts';
