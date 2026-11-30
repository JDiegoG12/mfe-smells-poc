import { resolvedImportsOf } from '../graph.ts';
import type { Evidence, Finding, MicroFrontend } from '../model.ts';
import { joinNames, type Rule, type RuleContext } from './rule.ts';

/** Distinct providers a single file imports from, and where it first does. */
interface FileFanOut {
  file: string;
  firstLine: number;
  providers: Set<string>;
}

/**
 * Hub-like dependency: a file of a micro frontend that is not the host imports
 * modules of at least `hubThreshold` distinct micro frontends. The host is
 * excluded, because composing the others by route is its job. One finding per
 * micro frontend, listing every file over the threshold (contract, section 3.4).
 */
export const hubLikeDependencyRule: Rule = {
  type: 'hub-like-dependency',
  detect(context: RuleContext): Finding[] {
    const { hubThreshold } = context.parameters;
    return context.store.microFrontends
      .filter((microFrontend) => !microFrontend.isHost)
      .flatMap((microFrontend) => {
        const hubFiles = fanOutByFile(microFrontend, context).filter(
          (fanOut) => fanOut.providers.size >= hubThreshold,
        );
        return hubFiles.length === 0
          ? []
          : [hubFinding(microFrontend.name, hubFiles, hubThreshold)];
      });
  },
};

/**
 * Groups a micro frontend's remote imports by file.
 *
 * @param microFrontend - The micro frontend.
 * @param context - The rule context.
 * @returns One entry per file that imports remote modules, sorted by file.
 */
function fanOutByFile(microFrontend: MicroFrontend, context: RuleContext): FileFanOut[] {
  const byFile = new Map<string, FileFanOut>();
  for (const { target, remoteImport } of resolvedImportsOf(microFrontend, context.storeNames)) {
    const fanOut = byFile.get(remoteImport.file) ?? {
      file: remoteImport.file,
      firstLine: remoteImport.line,
      providers: new Set<string>(),
    };
    fanOut.providers.add(target);
    fanOut.firstLine = Math.min(fanOut.firstLine, remoteImport.line);
    byFile.set(remoteImport.file, fanOut);
  }
  return [...byFile.values()].sort((left, right) => left.file.localeCompare(right.file));
}

/**
 * Builds the finding for one hub micro frontend.
 *
 * @param name - The micro frontend's name.
 * @param hubFiles - Its files over the threshold.
 * @param hubThreshold - The threshold in use.
 * @returns The finding.
 */
function hubFinding(name: string, hubFiles: FileFanOut[], hubThreshold: number): Finding {
  const evidence: Evidence[] = hubFiles.map((fanOut) => {
    const providers = [...fanOut.providers].sort();
    return {
      file: fanOut.file,
      line: fanOut.firstLine,
      detail: `imports modules of ${String(providers.length)} micro frontends: ${providers.join(', ')}`,
    };
  });
  const files = hubFiles.map((fanOut) => fanOut.file);
  return {
    type: 'hub-like-dependency',
    microfrontends: [name],
    message:
      `Micro frontend ${name} integrates fragments of at least ${String(hubThreshold)} other micro frontends ` +
      `in ${joinNames(files)}, which makes it a central point of interdependence.`,
    evidence,
  };
}
