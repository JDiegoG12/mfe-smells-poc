import type { AnalysisResult } from '../analyze.ts';
import type {
  AnalysisParameters,
  AnalysisWarning,
  DependencyEdge,
  ExposedModule,
  Finding,
  MicroFrontend,
  RemoteImport,
  SharedDependency,
} from '../model.ts';
import { TOOL_NAME, TOOL_VERSION } from '../version.ts';

/** One micro frontend as written in `report.json` (contract, section 3.5). */
export interface JsonMicroFrontend {
  name: string;
  version: string | null;
  isHost: boolean;
  exposes: ExposedModule[];
  remotes: { name: string; url: string }[];
  shared: SharedDependency[];
  remoteImports: RemoteImport[];
}

/** The content of `report.json` (contract, section 3.5). */
export interface JsonReport {
  tool: string;
  toolVersion: string;
  analyzedPath: string;
  analyzedAt: string;
  durationMs: number;
  parameters: AnalysisParameters;
  microfrontends: JsonMicroFrontend[];
  edges: DependencyEdge[];
  findings: Finding[];
  warnings: AnalysisWarning[];
}

/**
 * Builds the `report.json` object. Fields are listed one by one, so that the
 * internal bookkeeping of the model never leaks into the report.
 *
 * @param result - The analysis result.
 * @returns The report object.
 */
export function buildJsonReport(result: AnalysisResult): JsonReport {
  return {
    tool: TOOL_NAME,
    toolVersion: TOOL_VERSION,
    analyzedPath: result.store.analyzedPath,
    analyzedAt: result.analyzedAt.toISOString(),
    durationMs: result.durationMs,
    parameters: result.parameters,
    microfrontends: result.store.microFrontends.map(toJsonMicroFrontend),
    edges: result.graph.edges,
    findings: result.findings,
    warnings: result.warnings,
  };
}

/**
 * Serialises the report as indented JSON with a final newline.
 *
 * @param result - The analysis result.
 * @returns The content of `report.json`.
 */
export function renderJsonReport(result: AnalysisResult): string {
  return `${JSON.stringify(buildJsonReport(result), null, 2)}\n`;
}

/**
 * Keeps only the fields of a micro frontend that the contract lists.
 *
 * @param microFrontend - The micro frontend.
 * @returns Its entry in `report.json`.
 */
function toJsonMicroFrontend(microFrontend: MicroFrontend): JsonMicroFrontend {
  return {
    name: microFrontend.name,
    version: microFrontend.version,
    isHost: microFrontend.isHost,
    exposes: microFrontend.exposes,
    remotes: microFrontend.remotes.map((remote) => ({ name: remote.name, url: remote.url })),
    shared: microFrontend.shared,
    remoteImports: microFrontend.remoteImports,
  };
}
