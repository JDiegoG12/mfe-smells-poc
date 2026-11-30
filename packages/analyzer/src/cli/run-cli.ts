import path from 'node:path';
import { parseArgs } from 'node:util';

import { AnalysisError } from '../analysis-error.ts';
import { analyzeStore, type AnalysisResult } from '../analyze.ts';
import { DEFAULT_HUB_THRESHOLD } from '../model.ts';
import { writeReports } from '../reporters/write-reports.ts';
import { TOOL_NAME, TOOL_VERSION } from '../version.ts';

/** Exit codes of the command line (contract, section 3.1). */
export const EXIT_CODES = { noFindings: 0, findings: 1, error: 2 } as const;

/** Default output directory (contract, section 3.1). */
export const DEFAULT_OUT_DIRECTORY = './mfe-smells-report';

/** Where the command line writes and which directory it runs in. */
export interface CliEnvironment {
  /** Writes one line to standard output. */
  writeOut: (line: string) => void;
  /** Writes one line to standard error. */
  writeError: (line: string) => void;
  /** Directory relative paths are resolved from. */
  cwd: string;
}

/** Usage text, printed on `--help` and on a usage error. */
const USAGE = [
  `Usage: ${TOOL_NAME} analyze <store-path> [--out <directory>] [--hub-threshold <n>]`,
  '',
  'Statically detects micro frontend anti-patterns in a Module Federation store.',
  '',
  'Options:',
  `  --out <directory>     Output directory (default: ${DEFAULT_OUT_DIRECTORY})`,
  `  --hub-threshold <n>   Distinct micro frontends a file must import to be a hub (default: ${String(DEFAULT_HUB_THRESHOLD)})`,
  '  --help                Show this help',
  '',
  'Exit codes: 0 no findings, 1 findings, 2 analysis error.',
].join('\n');

/** Arguments of the `analyze` command, once validated. */
interface AnalyzeCommand {
  storePath: string;
  outDirectory: string;
  hubThreshold: number;
}

/**
 * Runs the command line: parses the arguments, analyses the store, writes the
 * reports and returns the exit code.
 *
 * @param args - Arguments after the program name.
 * @param environment - Output channels and working directory.
 * @returns The exit code: 0 no findings, 1 findings, 2 error.
 */
export function runCli(args: readonly string[], environment: CliEnvironment): number {
  try {
    const command = parseCommand(args);
    if (command === 'help') {
      environment.writeOut(USAGE);
      return EXIT_CODES.noFindings;
    }
    const result = analyzeStore({
      storePath: command.storePath,
      cwd: environment.cwd,
      parameters: { hubThreshold: command.hubThreshold },
    });
    writeReports(result, path.resolve(environment.cwd, command.outDirectory));
    printSummary(result, command.outDirectory, environment);
    return result.findings.length === 0 ? EXIT_CODES.noFindings : EXIT_CODES.findings;
  } catch (error: unknown) {
    return reportError(error, environment);
  }
}

/**
 * Parses and validates the arguments.
 *
 * @param args - Arguments after the program name.
 * @returns The `analyze` command, or `help`.
 * @throws {AnalysisError} on a usage error.
 */
function parseCommand(args: readonly string[]): AnalyzeCommand | 'help' {
  const { values, positionals } = parseArgs({
    args: [...args],
    allowPositionals: true,
    strict: true,
    options: {
      out: { type: 'string' },
      'hub-threshold': { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help === true) {
    return 'help';
  }
  const [command, storePath, ...extra] = positionals;
  if (command !== 'analyze' || storePath === undefined || extra.length > 0) {
    throw new AnalysisError(`Expected "analyze <store-path>".\n\n${USAGE}`);
  }
  return {
    storePath,
    outDirectory: values.out ?? DEFAULT_OUT_DIRECTORY,
    hubThreshold: parseHubThreshold(values['hub-threshold']),
  };
}

/**
 * Validates `--hub-threshold`.
 *
 * @param raw - The option's value, if given.
 * @returns The threshold.
 * @throws {AnalysisError} when the value is not a positive integer.
 */
function parseHubThreshold(raw: string | undefined): number {
  if (raw === undefined) {
    return DEFAULT_HUB_THRESHOLD;
  }
  const threshold = Number(raw);
  if (!/^\d+$/.test(raw) || threshold < 1) {
    throw new AnalysisError(`--hub-threshold must be a positive integer, got "${raw}".`);
  }
  return threshold;
}

/**
 * Prints the findings and where the reports were written.
 *
 * @param result - The analysis result.
 * @param outDirectory - Output directory as given.
 * @param environment - Output channels.
 */
function printSummary(
  result: AnalysisResult,
  outDirectory: string,
  environment: CliEnvironment,
): void {
  environment.writeOut(
    `${TOOL_NAME} ${TOOL_VERSION}: analyzed ${result.store.analyzedPath} ` +
      `(${String(result.store.microFrontends.length)} micro frontends, ${String(result.durationMs)} ms)`,
  );
  for (const finding of result.findings) {
    environment.writeOut(`  finding  ${finding.type}: ${finding.microfrontends.join(', ')}`);
  }
  for (const warning of result.warnings) {
    environment.writeOut(`  warning  ${warning.type}: ${warning.message}`);
  }
  environment.writeOut(
    `${String(result.findings.length)} findings, ${String(result.warnings.length)} warnings. Reports written to ${outDirectory}`,
  );
}

/**
 * Prints an error and returns the error exit code.
 *
 * @param error - What was thrown.
 * @param environment - Output channels.
 * @returns Exit code 2.
 */
function reportError(error: unknown, environment: CliEnvironment): number {
  const isExpected =
    error instanceof AnalysisError || (error instanceof TypeError && 'code' in error);
  const message = error instanceof Error ? error.message : String(error);
  environment.writeError(isExpected ? `Error: ${message}` : `Unexpected error: ${message}`);
  return EXIT_CODES.error;
}
