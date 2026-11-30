import { Node, SyntaxKind, type Expression, type ObjectLiteralExpression } from 'ts-morph';

import { AnalysisError } from './analysis-error.ts';

/** Where a value is read from, so an error can point at it. */
export interface LiteralSource {
  /** Configuration file, relative to the store, with `/` separators. */
  file: string;
  /** Dotted path of the field being read, such as `remotes.cart`. */
  field: string;
}

/** A property of an object literal whose key is itself a literal. */
export interface LiteralEntry {
  /** Property key. */
  key: string;
  /** Property value, still unvalidated. */
  value: Expression;
  /** Line of the property. */
  line: number;
}

/**
 * Builds the error for a value that is not a literal. The message names the
 * file, the line, the field and what was found, because the fix is always to
 * replace that one expression with a literal.
 *
 * @param source - Where the value was read from.
 * @param node - The offending node.
 * @param expected - What the field must be, such as "a string literal".
 * @returns The error to throw.
 */
export function nonLiteralError(
  source: LiteralSource,
  node: Node,
  expected: string,
): AnalysisError {
  const found = node.getText().split('\n')[0] ?? '';
  return new AnalysisError(
    `Non-literal Module Federation configuration in ${source.file}:${String(node.getStartLineNumber())}: ` +
      `"${source.field}" must be ${expected}, found ${node.getKindName()} \`${found}\`. ` +
      'The analyzer never executes the configuration, so it only accepts literal values.',
  );
}

/**
 * Removes wrappers that do not change a literal value: parentheses,
 * `as const` and `satisfies` clauses.
 *
 * @param node - An expression.
 * @returns The innermost wrapped expression.
 */
export function unwrapExpression(node: Expression): Expression {
  if (
    Node.isParenthesizedExpression(node) ||
    Node.isAsExpression(node) ||
    Node.isSatisfiesExpression(node)
  ) {
    return unwrapExpression(node.getExpression());
  }
  return node;
}

/**
 * Reads a string literal, with or without template quotes.
 *
 * @param node - The expression to read.
 * @param source - Where the value was read from.
 * @returns The string value.
 * @throws {AnalysisError} when the expression is not a string literal.
 */
export function readString(node: Expression, source: LiteralSource): string {
  const value = unwrapExpression(node);
  if (Node.isStringLiteral(value) || Node.isNoSubstitutionTemplateLiteral(value)) {
    return value.getLiteralValue();
  }
  throw nonLiteralError(source, value, 'a string literal');
}

/**
 * Reads a boolean literal.
 *
 * @param node - The expression to read.
 * @param source - Where the value was read from.
 * @returns The boolean value.
 * @throws {AnalysisError} when the expression is not `true` or `false`.
 */
export function readBoolean(node: Expression, source: LiteralSource): boolean {
  const value = unwrapExpression(node);
  if (value.isKind(SyntaxKind.TrueKeyword)) {
    return true;
  }
  if (value.isKind(SyntaxKind.FalseKeyword)) {
    return false;
  }
  throw nonLiteralError(source, value, 'a boolean literal');
}

/**
 * Returns the literal key of an object property, or `undefined` when the key
 * is computed and therefore cannot be known without executing code.
 *
 * @param property - A property assignment.
 * @returns The key, or `undefined`.
 */
function literalKeyOf(property: Node): string | undefined {
  if (!Node.isPropertyAssignment(property)) {
    return undefined;
  }
  const nameNode = property.getNameNode();
  if (Node.isStringLiteral(nameNode)) {
    return nameNode.getLiteralValue();
  }
  // An identifier or a number key reads the same as its source text.
  return Node.isIdentifier(nameNode) || Node.isNumericLiteral(nameNode)
    ? nameNode.getText()
    : undefined;
}

/**
 * Reads the properties of an object literal. Every property must have a
 * literal key: a spread, a shorthand, a method or a computed key could hide
 * any value, so they are rejected.
 *
 * @param node - The expression to read.
 * @param source - Where the value was read from.
 * @returns The properties, in source order.
 * @throws {AnalysisError} when the expression or one of its keys is not literal.
 */
export function readObjectEntries(node: Expression, source: LiteralSource): LiteralEntry[] {
  return objectLiteralOf(node, source)
    .getProperties()
    .map((property) => {
      const key = literalKeyOf(property);
      if (key === undefined || !Node.isPropertyAssignment(property)) {
        throw nonLiteralError(source, property, 'an object with literal keys');
      }
      return { key, value: property.getInitializerOrThrow(), line: property.getStartLineNumber() };
    });
}

/**
 * Returns the object literal behind an expression.
 *
 * @param node - The expression to read.
 * @param source - Where the value was read from.
 * @returns The object literal.
 * @throws {AnalysisError} when the expression is not an object literal.
 */
export function objectLiteralOf(node: Expression, source: LiteralSource): ObjectLiteralExpression {
  const value = unwrapExpression(node);
  if (!Node.isObjectLiteralExpression(value)) {
    throw nonLiteralError(source, value, 'an object literal');
  }
  return value;
}

/**
 * Finds one property of the top level configuration object without reading
 * the others. Fields the model does not need, such as `dts` or
 * `shareStrategy`, are never inspected, so any value there is accepted. A
 * spread is still rejected, because it could hide the field being looked for.
 *
 * @param config - The configuration object.
 * @param key - Field name.
 * @param file - Configuration file, for error messages.
 * @returns The field's value and line, or `undefined` when it is absent.
 * @throws {AnalysisError} when the object has a spread or a computed key.
 */
export function findField(
  config: ObjectLiteralExpression,
  key: string,
  file: string,
): LiteralEntry | undefined {
  for (const property of config.getProperties()) {
    if (
      Node.isSpreadAssignment(property) ||
      Node.isComputedPropertyName(propertyNameOf(property))
    ) {
      throw nonLiteralError(
        { file, field: key },
        property,
        'declared without spreads or computed keys',
      );
    }
    if (literalKeyOf(property) === key && Node.isPropertyAssignment(property)) {
      return { key, value: property.getInitializerOrThrow(), line: property.getStartLineNumber() };
    }
    if (Node.isShorthandPropertyAssignment(property) && property.getName() === key) {
      throw nonLiteralError({ file, field: key }, property, 'a literal value');
    }
  }
  return undefined;
}

/**
 * Returns the name node of an object member, when it has one.
 *
 * @param property - An object member.
 * @returns The name node, or the member itself when it has no name.
 */
function propertyNameOf(property: Node): Node {
  return Node.isPropertyAssignment(property) || Node.isMethodDeclaration(property)
    ? property.getNameNode()
    : property;
}
