import os from 'node:os';

import { TOOL_VERSION } from '@mfe-smells/analyzer';

/** The machine and software the evaluation ran on. */
export interface EvaluationEnvironment {
  /** Node.js version, such as `v24.20.0`. */
  nodeVersion: string;
  /** Analyzer version. */
  analyzerVersion: string;
  /** Operating system. */
  os: { platform: string; release: string; arch: string };
  /** Processor model and number of logical cores. */
  cpu: { model: string; logicalCores: number };
  /** Total memory, in gibibytes, rounded to one decimal. */
  totalMemoryGiB: number;
}

/**
 * Describes the machine from Node.js itself, so the report never carries a
 * hand written description that could be wrong.
 *
 * @returns The environment.
 */
export function describeEnvironment(): EvaluationEnvironment {
  const cpus = os.cpus();
  return {
    nodeVersion: process.version,
    analyzerVersion: TOOL_VERSION,
    os: { platform: os.platform(), release: os.release(), arch: os.arch() },
    cpu: { model: cpus[0]?.model.trim() ?? 'unknown', logicalCores: cpus.length },
    totalMemoryGiB: Math.round((os.totalmem() / 1024 ** 3) * 10) / 10,
  };
}
