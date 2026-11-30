import {
  Node,
  SyntaxKind,
  type Expression,
  type ObjectLiteralExpression,
  type Project,
} from 'ts-morph';

import { AnalysisError } from './analysis-error.ts';
import {
  findField,
  nonLiteralError,
  objectLiteralOf,
  readBoolean,
  readObjectEntries,
  readString,
  unwrapExpression,
} from './config-literals.ts';
import type { ExposedModule, RemoteReference, SharedDependency } from './model.ts';

/** Factory the contract requires around the configuration (section 2.3). */
const CONFIG_FACTORY_NAME = 'createModuleFederationConfig';

/** The part of a Module Federation configuration the model needs. */
export interface FederationConfig {
  /** Micro frontend name. */
  name: string;
  /** Exposed modules. */
  exposes: ExposedModule[];
  /** Declared remotes. */
  remotes: RemoteReference[];
  /** Shared dependencies. */
  shared: SharedDependency[];
}

/**
 * Reads a `module-federation.config.ts` as a syntax tree. The file is parsed,
 * never imported or executed, so only literal values can be understood; any
 * other expression in a field the model needs is reported as an error.
 *
 * @param project - The ts-morph project used to parse files.
 * @param configPath - Absolute path of the configuration file.
 * @param file - The same path relative to the store, for error messages.
 * @returns The fields the model needs.
 * @throws {AnalysisError} when the configuration is not literal or lacks a name.
 */
export function readFederationConfig(
  project: Project,
  configPath: string,
  file: string,
): FederationConfig {
  const config = configObjectOf(project, configPath, file);
  const nameField = findField(config, 'name', file);
  if (nameField === undefined) {
    throw new AnalysisError(`The Module Federation configuration in ${file} has no "name".`);
  }
  return {
    name: readString(nameField.value, { file, field: 'name' }),
    exposes: readExposes(config, file),
    remotes: readRemotes(config, file),
    shared: readShared(config, file),
  };
}

/**
 * Finds the object literal the configuration file exports by default, either
 * bare or wrapped in `createModuleFederationConfig({...})`.
 *
 * @param project - The ts-morph project used to parse files.
 * @param configPath - Absolute path of the configuration file.
 * @param file - The same path relative to the store, for error messages.
 * @returns The configuration object.
 * @throws {AnalysisError} when there is no default export or it is not literal.
 */
function configObjectOf(
  project: Project,
  configPath: string,
  file: string,
): ObjectLiteralExpression {
  const sourceFile = project.addSourceFileAtPath(configPath);
  const exported = sourceFile.getExportAssignment((assignment) => !assignment.isExportEquals());
  if (exported === undefined) {
    throw new AnalysisError(
      `The Module Federation configuration in ${file} has no default export.`,
    );
  }
  const expression = unwrapExpression(exported.getExpression());
  const source = { file, field: 'export default' };
  if (Node.isCallExpression(expression)) {
    const [argument] = expression.getArguments();
    const isFactory = expression.getExpression().getText() === CONFIG_FACTORY_NAME;
    if (!isFactory || argument === undefined || !Node.isExpression(argument)) {
      throw nonLiteralError(
        source,
        expression,
        `${CONFIG_FACTORY_NAME}({...}) or an object literal`,
      );
    }
    return objectLiteralOf(argument, source);
  }
  return objectLiteralOf(expression, source);
}

/**
 * Reads the `exposes` field.
 *
 * @param config - The configuration object.
 * @param file - Configuration file, for error messages.
 * @returns The exposed modules, sorted by name.
 */
function readExposes(config: ObjectLiteralExpression, file: string): ExposedModule[] {
  const field = findField(config, 'exposes', file);
  if (field === undefined) {
    return [];
  }
  return readObjectEntries(field.value, { file, field: 'exposes' })
    .map((entry) => ({
      name: entry.key.replace(/^\.\//, ''),
      path: readString(entry.value, { file, field: `exposes.${entry.key}` }),
    }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

/**
 * Reads the `remotes` field.
 *
 * @param config - The configuration object.
 * @param file - Configuration file, for error messages.
 * @returns The declared remotes, sorted by alias.
 */
function readRemotes(config: ObjectLiteralExpression, file: string): RemoteReference[] {
  const field = findField(config, 'remotes', file);
  if (field === undefined) {
    return [];
  }
  return readObjectEntries(field.value, { file, field: 'remotes' })
    .map((entry) => ({
      name: entry.key,
      url: readString(entry.value, { file, field: `remotes.${entry.key}` }),
      line: entry.line,
    }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

/**
 * Reads the `shared` field, in its object form (`{ react: {...} }` or
 * `{ react: '19.0.0' }`) or its array form (`['react']`).
 *
 * @param config - The configuration object.
 * @param file - Configuration file, for error messages.
 * @returns The shared dependencies, sorted by name.
 */
function readShared(config: ObjectLiteralExpression, file: string): SharedDependency[] {
  const field = findField(config, 'shared', file);
  if (field === undefined) {
    return [];
  }
  const value = unwrapExpression(field.value);
  const shared = Node.isArrayLiteralExpression(value)
    ? value.getElements().map((element) => ({
        name: readString(element, { file, field: 'shared[]' }),
        requiredVersion: null,
        singleton: false,
      }))
    : readObjectEntries(value, { file, field: 'shared' }).map((entry) =>
        readSharedEntry(entry.key, entry.value, file),
      );
  return shared.sort((left, right) => left.name.localeCompare(right.name));
}

/**
 * Reads one entry of the object form of `shared`. Options the model does not
 * need, such as `eager`, are ignored.
 *
 * @param name - Shared package name.
 * @param node - The entry's value.
 * @param file - Configuration file, for error messages.
 * @returns The shared dependency.
 */
function readSharedEntry(name: string, node: Expression, file: string): SharedDependency {
  const field = `shared.${name}`;
  const value = unwrapExpression(node);
  if (!Node.isObjectLiteralExpression(value)) {
    return { name, requiredVersion: readString(value, { file, field }), singleton: false };
  }
  const singleton = findField(value, 'singleton', file);
  const requiredVersion = findField(value, 'requiredVersion', file);
  return {
    name,
    requiredVersion:
      requiredVersion === undefined ? null : readVersionOrFalse(requiredVersion.value, file, field),
    singleton:
      singleton === undefined
        ? false
        : readBoolean(singleton.value, { file, field: `${field}.singleton` }),
  };
}

/**
 * Reads `requiredVersion`, which Module Federation also accepts as `false`
 * to turn the version check off.
 *
 * @param node - The value.
 * @param file - Configuration file, for error messages.
 * @param field - Dotted path of the shared entry.
 * @returns The version, or `null` for `false`.
 */
function readVersionOrFalse(node: Expression, file: string, field: string): string | null {
  return unwrapExpression(node).isKind(SyntaxKind.FalseKeyword)
    ? null
    : readString(node, { file, field: `${field}.requiredVersion` });
}
