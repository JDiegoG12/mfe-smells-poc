import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

import { Node, SyntaxKind, type Project, type SourceFile } from 'ts-morph';

import type { ImportKind, RemoteImport } from './model.ts';
import { relativeToStore } from './paths.ts';

/** Source extensions that can import a remote module. */
const SOURCE_EXTENSIONS = new Set(['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs']);

/** Directories that never hold the micro frontend's own source. */
const IGNORED_DIRECTORIES = new Set(['node_modules', 'dist']);

/** Settings for one scan. */
export interface ScanOptions {
  /** Absolute path of the store, to make file paths relative. */
  storeRoot: string;
  /** Absolute path of the `src/` directory to scan. */
  sourceRoot: string;
  /**
   * Aliases that count as remotes: the ones the micro frontend declares plus
   * the names of the other micro frontends of the store. The second group is
   * what makes an import of an undeclared remote visible.
   */
  remoteAliases: ReadonlySet<string>;
}

/** A module specifier found in the code, before it is matched to a remote. */
interface FoundSpecifier {
  specifier: string;
  line: number;
  kind: ImportKind;
}

/**
 * Finds the imports of remote modules in a micro frontend's `src/` directory.
 * Files are parsed with ts-morph and never executed. Static imports, re-exports
 * and dynamic `import('remote/Module')` calls are all recognised, including the
 * dynamic import inside `React.lazy(async () => import('remote/Module'))`.
 * Declaration files and type-only imports are skipped: they vanish at build
 * time and create no runtime dependency.
 *
 * @param project - The ts-morph project used to parse files.
 * @param options - What to scan and which aliases are remotes.
 * @returns The remote imports, sorted by file and line.
 */
export function scanRemoteImports(project: Project, options: ScanOptions): RemoteImport[] {
  return listSourceFiles(options.sourceRoot)
    .flatMap((filePath) => {
      const sourceFile = project.addSourceFileAtPath(filePath);
      const file = relativeToStore(options.storeRoot, filePath);
      return findSpecifiers(sourceFile).flatMap((found) => {
        const parsed = parseRemoteSpecifier(found.specifier, options.remoteAliases);
        return parsed === undefined
          ? []
          : [{ ...parsed, file, line: found.line, kind: found.kind }];
      });
    })
    .sort((left, right) => left.file.localeCompare(right.file) || left.line - right.line);
}

/**
 * Splits `remote/Module` into its remote alias and module path, when the
 * alias is one of the known remotes. Package imports such as
 * `react-dom/client` or `@scope/pkg/x` are therefore never mistaken for
 * remote modules.
 *
 * @param specifier - A module specifier.
 * @param remoteAliases - Aliases that count as remotes.
 * @returns The alias and module, or `undefined` when it is not a remote import.
 */
export function parseRemoteSpecifier(
  specifier: string,
  remoteAliases: ReadonlySet<string>,
): { remote: string; module: string } | undefined {
  const separator = specifier.indexOf('/');
  if (separator <= 0) {
    return undefined;
  }
  const remote = specifier.slice(0, separator);
  const module = specifier.slice(separator + 1);
  return remoteAliases.has(remote) && module !== '' ? { remote, module } : undefined;
}

/**
 * Collects every literal module specifier of one file.
 *
 * @param sourceFile - The parsed file.
 * @returns The specifiers with their line and import kind.
 */
function findSpecifiers(sourceFile: SourceFile): FoundSpecifier[] {
  const staticImports = [
    ...sourceFile.getImportDeclarations(),
    ...sourceFile.getExportDeclarations(),
  ]
    .filter((declaration) => !declaration.isTypeOnly())
    .flatMap((declaration) => {
      const specifier = declaration.getModuleSpecifierValue();
      return specifier === undefined
        ? []
        : [{ specifier, line: declaration.getStartLineNumber(), kind: 'static' as const }];
    });

  const dynamicImports = sourceFile
    .getDescendantsOfKind(SyntaxKind.CallExpression)
    .filter((call) => call.getExpression().isKind(SyntaxKind.ImportKeyword))
    .flatMap((call) => {
      const [argument] = call.getArguments();
      // A computed specifier such as import(name) cannot be known statically.
      const isLiteral =
        Node.isStringLiteral(argument) || Node.isNoSubstitutionTemplateLiteral(argument);
      return isLiteral
        ? [
            {
              specifier: argument.getLiteralValue(),
              line: call.getStartLineNumber(),
              kind: 'dynamic' as const,
            },
          ]
        : [];
    });

  return [...staticImports, ...dynamicImports];
}

/**
 * Lists the source files under a directory, recursively and in a stable order.
 *
 * @param sourceRoot - Absolute path of the directory.
 * @returns Absolute paths of the source files, without declaration files.
 */
function listSourceFiles(sourceRoot: string): string[] {
  if (!existsSync(sourceRoot)) {
    return [];
  }
  return readdirSync(sourceRoot, { withFileTypes: true })
    .flatMap((entry) => {
      const entryPath = path.join(sourceRoot, entry.name);
      if (entry.isDirectory()) {
        return IGNORED_DIRECTORIES.has(entry.name) ? [] : listSourceFiles(entryPath);
      }
      return isScannableFile(entry.name) ? [entryPath] : [];
    })
    .sort();
}

/**
 * Tells whether a file can import remote modules at run time.
 *
 * @param fileName - File name with its extension.
 * @returns Whether the file is a source file and not a declaration file.
 */
function isScannableFile(fileName: string): boolean {
  const isDeclaration = /\.d\.[mc]?ts$/.test(fileName);
  return !isDeclaration && SOURCE_EXTENSIONS.has(path.extname(fileName));
}
