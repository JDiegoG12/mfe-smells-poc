import type { AnalysisWarning, MicroFrontend, StoreModel } from './model.ts';

/**
 * Collects the configuration warnings of a store (contract, section 3.3): a
 * remote declared but never imported, and an import of a remote that is not
 * declared. Neither is an anti-pattern, so neither changes the exit code.
 *
 * @param store - The store model.
 * @returns The warnings, grouped by micro frontend.
 */
export function collectWarnings(store: StoreModel): AnalysisWarning[] {
  return store.microFrontends.flatMap((microFrontend) => [
    ...unusedRemotes(microFrontend),
    ...undeclaredRemotes(microFrontend),
  ]);
}

/**
 * Finds the remotes a micro frontend declares but never imports.
 *
 * @param microFrontend - The micro frontend.
 * @returns One warning per unused remote.
 */
function unusedRemotes(microFrontend: MicroFrontend): AnalysisWarning[] {
  const used = new Set(microFrontend.remoteImports.map((remoteImport) => remoteImport.remote));
  return microFrontend.remotes
    .filter((remote) => !used.has(remote.name))
    .map((remote) => ({
      type: 'unused-remote',
      microfrontend: microFrontend.name,
      message: `${microFrontend.name} declares the remote ${remote.name} but its code never imports it.`,
      evidence: [
        {
          file: microFrontend.sources.configFile,
          line: remote.line,
          detail: `declares ${remote.name}: ${remote.url}`,
        },
      ],
    }));
}

/**
 * Finds the imports of remotes that the micro frontend does not declare.
 *
 * @param microFrontend - The micro frontend.
 * @returns One warning per undeclared alias, listing every import of it.
 */
function undeclaredRemotes(microFrontend: MicroFrontend): AnalysisWarning[] {
  const declared = new Set(microFrontend.remotes.map((remote) => remote.name));
  const undeclaredImports = microFrontend.remoteImports.filter(
    (remoteImport) => !declared.has(remoteImport.remote),
  );
  const aliases = [...new Set(undeclaredImports.map((remoteImport) => remoteImport.remote))].sort();
  return aliases.map((alias) => ({
    type: 'undeclared-remote',
    microfrontend: microFrontend.name,
    message: `${microFrontend.name} imports modules of ${alias}, which is not declared in its remotes.`,
    evidence: undeclaredImports
      .filter((remoteImport) => remoteImport.remote === alias)
      .map((remoteImport) => ({
        file: remoteImport.file,
        line: remoteImport.line,
        detail: `imports ${remoteImport.remote}/${remoteImport.module}`,
      })),
  }));
}
