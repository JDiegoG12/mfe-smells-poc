/**
 * Data model shared by every stage of the analysis (contract, sections 3.2 to
 * 3.5). Every path stored here is relative to the analysed store and uses `/`
 * as its separator, so reports are identical on Windows and on Unix.
 */

/** A module a micro frontend exposes through Module Federation. */
export interface ExposedModule {
  /** Exposed name without the leading `./`, as consumers import it. */
  name: string;
  /** Source file the exposed name points to, as written in the configuration. */
  path: string;
}

/** A remote a micro frontend declares in its Module Federation configuration. */
export interface RemoteReference {
  /** Alias the code imports from, the key of the `remotes` object. */
  name: string;
  /** Full remote string, `<entry>@<url>`. */
  url: string;
  /** Line of the declaration inside the configuration file. */
  line: number;
}

/** A dependency a micro frontend shares with the others. */
export interface SharedDependency {
  /** Package name. */
  name: string;
  /** Declared `requiredVersion`, or `null` when there is none. */
  requiredVersion: string | null;
  /** Whether only one copy may be loaded. */
  singleton: boolean;
}

/** How a remote module is brought into the code. */
export type ImportKind = 'static' | 'dynamic';

/** An import of a remote module found in the source code. */
export interface RemoteImport {
  /** Remote alias, the first segment of the specifier. */
  remote: string;
  /** Module path after the remote alias, such as `MiniCart`. */
  module: string;
  /** File that contains the import, relative to the store. */
  file: string;
  /** Line of the import. */
  line: number;
  /** Whether the import is a static declaration or a dynamic `import()`. */
  kind: ImportKind;
}

/** Everything the analysis extracts from one micro frontend (section 3.2). */
export interface MicroFrontend {
  /** Name from `module-federation.config.ts`. */
  name: string;
  /** Directory of the micro frontend, relative to the store. */
  directory: string;
  /** `version` from `package.json`, or `null` when it is missing. */
  version: string | null;
  /** True when the micro frontend exposes no modules. */
  isHost: boolean;
  /** Modules this micro frontend exposes. */
  exposes: ExposedModule[];
  /** Remotes this micro frontend declares. */
  remotes: RemoteReference[];
  /** Dependencies this micro frontend shares. */
  shared: SharedDependency[];
  /** Remote modules the source code imports. */
  remoteImports: RemoteImport[];
  /** Where the model was read from, for evidence. Not part of `report.json`. */
  sources: ModelSources;
}

/** Files a micro frontend's model was read from, relative to the store. */
export interface ModelSources {
  /** The `module-federation.config.ts`. */
  configFile: string;
  /** The `package.json`, whether or not it exists. */
  packageFile: string;
  /** Whether the `package.json` exists. */
  hasPackageJson: boolean;
  /** Line of the `version` field, or 1 when it is missing. */
  versionLine: number;
}

/** The model of a whole store: its micro frontends, sorted by name. */
export interface StoreModel {
  /** Store path as given by the user, normalised to `/` separators. */
  analyzedPath: string;
  /** Micro frontends of the store, sorted by name. */
  microFrontends: MicroFrontend[];
}

/** An edge of the dependency graph: the code of `from` imports modules of `to`. */
export interface DependencyEdge {
  /** Consumer micro frontend. */
  from: string;
  /** Provider micro frontend. */
  to: string;
  /** Imported modules, sorted and without duplicates. */
  modules: string[];
}

/** A location in the analysed store that supports a finding or a warning. */
export interface Evidence {
  /** File, relative to the store, with `/` separators. */
  file: string;
  /** Line inside that file. */
  line: number;
  /** Short human readable explanation, in English. */
  detail: string;
}

/** An anti-pattern instance detected by a rule. */
export interface Finding {
  /** Anti-pattern type, such as `cyclic-dependency`. */
  type: string;
  /** Micro frontends involved, sorted alphabetically. */
  microfrontends: string[];
  /** Human readable explanation, in English. */
  message: string;
  /** Locations that support the finding. */
  evidence: Evidence[];
}

/** Warning categories (contract, section 3.3). */
export type WarningType = 'unused-remote' | 'undeclared-remote';

/** A configuration observation that is not an anti-pattern. */
export interface AnalysisWarning {
  /** Warning category. */
  type: WarningType;
  /** Micro frontend the warning belongs to. */
  microfrontend: string;
  /** Human readable explanation, in English. */
  message: string;
  /** Locations that support the warning. */
  evidence: Evidence[];
}

/** Tunable parameters of the analysis. */
export interface AnalysisParameters {
  /** Distinct micro frontends a single file must import from to be a hub. */
  hubThreshold: number;
}

/** Provisional hub threshold of the contract (section 3.4). */
export const DEFAULT_HUB_THRESHOLD = 3;
