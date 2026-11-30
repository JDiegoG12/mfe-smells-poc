import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { EXIT_CODES, runCli } from '../src/cli/run-cli.ts';
import { TOOL_VERSION } from '../src/version.ts';
import { makeTemporaryDirectory, PROJECTS_DIRECTORY } from './helpers.ts';

/** What one run of the command line printed and returned. */
interface CliRun {
  code: number;
  out: string;
  error: string;
}

/**
 * Runs the command line from the projects directory.
 *
 * @param args - Arguments after the program name.
 * @returns The exit code and the captured output.
 */
function run(...args: string[]): CliRun {
  const out: string[] = [];
  const error: string[] = [];
  const code = runCli(args, {
    writeOut: (line) => out.push(line),
    writeError: (line) => error.push(line),
    cwd: PROJECTS_DIRECTORY,
  });
  return { code, out: out.join('\n'), error: error.join('\n') };
}

describe('runCli', () => {
  it('exits with 1 when there are findings and writes the reports to --out', () => {
    const outDirectory = makeTemporaryDirectory();
    const result = run('analyze', 'direct-cycle', '--out', outDirectory);
    expect(result.code).toBe(EXIT_CODES.findings);
    expect(result.out).toContain('finding  cyclic-dependency: a, b');
    for (const file of ['report.json', 'report.md', 'graph.mmd']) {
      expect(existsSync(path.join(outDirectory, file))).toBe(true);
    }
  });

  it('exits with 0 when there are no findings, printing the warnings', () => {
    const result = run('analyze', 'warnings', '--out', makeTemporaryDirectory());
    expect(result.code).toBe(EXIT_CODES.noFindings);
    expect(result.out).toContain('warning  unused-remote');
    expect(result.out).toContain('0 findings, 2 warnings');
  });

  it('exits with 2 and a clear message on a non-literal configuration', () => {
    const result = run('analyze', 'non-literal', '--out', makeTemporaryDirectory());
    expect(result.code).toBe(EXIT_CODES.error);
    expect(result.error).toContain(
      'Error: Non-literal Module Federation configuration in shell/module-federation.config.ts:8',
    );
  });

  it('passes --hub-threshold to the analysis', () => {
    const outDirectory = makeTemporaryDirectory();
    expect(run('analyze', 'hubs', '--out', outDirectory, '--hub-threshold', '2').code).toBe(
      EXIT_CODES.findings,
    );
    const report = JSON.parse(readFileSync(path.join(outDirectory, 'report.json'), 'utf8')) as {
      parameters: { hubThreshold: number };
      findings: unknown[];
    };
    expect(report.parameters.hubThreshold).toBe(2);
    expect(report.findings).toHaveLength(2);
  });

  it('writes to ./mfe-smells-report by default', () => {
    const cwd = makeTemporaryDirectory();
    const code = runCli(['analyze', path.join(PROJECTS_DIRECTORY, 'acyclic')], {
      writeOut: () => undefined,
      writeError: () => undefined,
      cwd,
    });
    expect(code).toBe(EXIT_CODES.noFindings);
    expect(existsSync(path.join(cwd, 'mfe-smells-report', 'report.json'))).toBe(true);
  });

  it('prints the usage on --help', () => {
    const result = run('--help');
    expect(result.code).toBe(EXIT_CODES.noFindings);
    expect(result.out).toContain('Usage: mfe-smells analyze <store-path>');
    expect(TOOL_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it.each([
    [['analyze'], 'Expected "analyze <store-path>"'],
    [['inspect', 'acyclic'], 'Expected "analyze <store-path>"'],
    [['analyze', 'a', 'b'], 'Expected "analyze <store-path>"'],
    [['analyze', 'acyclic', '--hub-threshold', '0'], '--hub-threshold must be a positive integer'],
    [
      ['analyze', 'acyclic', '--hub-threshold', 'two'],
      '--hub-threshold must be a positive integer',
    ],
    [['analyze', 'acyclic', '--unknown'], "Unknown option '--unknown'"],
    [['analyze', 'does-not-exist'], 'is not a directory'],
  ])('exits with 2 on %j', (args, message) => {
    const result = run(...args);
    expect(result.code).toBe(EXIT_CODES.error);
    expect(result.error).toContain(message);
  });

  it('keeps the tool version in sync with package.json', () => {
    const packageJson = JSON.parse(
      readFileSync(path.join(import.meta.dirname, '..', 'package.json'), 'utf8'),
    ) as {
      version: string;
    };
    expect(TOOL_VERSION).toBe(packageJson.version);
  });
});
