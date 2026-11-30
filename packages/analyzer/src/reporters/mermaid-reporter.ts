import type { AnalysisResult } from '../analyze.ts';
import type { MicroFrontend } from '../model.ts';
import { cycleEdgePredicate } from './cycle-edges.ts';

/** Style of a node involved in at least one finding. */
const FINDING_CLASS = 'classDef finding fill:#fdecea,stroke:#c0392b,stroke-width:2px,color:#1a1a1a';

/** Style of the host, which composes the others and is never a hub. */
const HOST_CLASS = 'classDef host fill:#eef3f8,stroke:#4a6785,color:#1a1a1a';

/** Style of an edge that belongs to a dependency cycle. */
const CYCLE_EDGE_STYLE = 'stroke:#c0392b,stroke-width:3px';

/**
 * Renders `graph.mmd`: the dependency graph as a Mermaid `flowchart LR`
 * (contract, section 3.6). Nodes with findings get the `finding` class and
 * edges of a cycle are drawn in red. Mermaid styles edges with `linkStyle`
 * rather than `classDef`, which only applies to nodes.
 *
 * @param result - The analysis result.
 * @returns The content of `graph.mmd`.
 */
export function renderMermaidGraph(result: AnalysisResult): string {
  const { graph } = result;
  const isCycleEdge = cycleEdgePredicate(graph);
  const withFindings = new Set(result.findings.flatMap((finding) => finding.microfrontends));
  const hosts = result.store.microFrontends.filter((microFrontend) => microFrontend.isHost);

  const lines = ['flowchart LR', ...result.store.microFrontends.map(nodeLine)];
  for (const edge of graph.edges) {
    lines.push(`  ${nodeId(edge.from)} -->|"${edge.modules.join(', ')}"| ${nodeId(edge.to)}`);
  }

  const cycleIndexes = graph.edges.flatMap((edge, index) => (isCycleEdge(edge) ? [index] : []));
  if (cycleIndexes.length > 0) {
    lines.push(`  linkStyle ${cycleIndexes.join(',')} ${CYCLE_EDGE_STYLE}`);
  }
  lines.push(`  ${FINDING_CLASS}`, `  ${HOST_CLASS}`);
  if (hosts.length > 0) {
    lines.push(`  class ${hosts.map((host) => nodeId(host.name)).join(',')} host`);
  }
  if (withFindings.size > 0) {
    lines.push(`  class ${[...withFindings].sort().map(nodeId).join(',')} finding`);
  }
  return `${lines.join('\n')}\n`;
}

/**
 * Declares one node, labelled with its name, version and role.
 *
 * @param microFrontend - The micro frontend.
 * @returns The Mermaid line.
 */
function nodeLine(microFrontend: MicroFrontend): string {
  const version = microFrontend.version ?? 'no version';
  const role = microFrontend.isHost ? ' (host)' : '';
  return `  ${nodeId(microFrontend.name)}["${microFrontend.name}<br/>${version}${role}"]`;
}

/**
 * Turns a micro frontend name into a Mermaid node id. Ids are prefixed so a
 * name can never collide with a Mermaid keyword such as `end` or `class`.
 *
 * @param name - The micro frontend's name.
 * @returns A safe node id.
 */
function nodeId(name: string): string {
  return `mfe_${name.replace(/[^A-Za-z0-9_]/g, '_')}`;
}
