import { describe, expect, it } from 'vitest';

import {
  buildDependencyGraph,
  resolveRemoteTarget,
  stronglyConnectedComponents,
} from '../src/graph.ts';
import type { MicroFrontend } from '../src/model.ts';
import { analyzeProject } from './helpers.ts';

describe('buildDependencyGraph', () => {
  it('has an edge for every pair whose code imports modules, carrying the modules', () => {
    expect(analyzeProject('acyclic').graph).toEqual({
      nodes: ['a', 'b', 'shell'],
      edges: [
        { from: 'a', to: 'b', modules: ['B'] },
        { from: 'shell', to: 'a', modules: ['A'] },
        { from: 'shell', to: 'b', modules: ['B'] },
      ],
    });
  });

  it('merges the modules of one edge and keeps declared but unused remotes out', () => {
    const { store } = analyzeProject('warnings');
    expect(buildDependencyGraph(store).edges).toEqual([
      { from: 'shell', to: 'a', modules: ['A'] },
      { from: 'shell', to: 'c', modules: ['C'] },
    ]);
  });
});

describe('stronglyConnectedComponents', () => {
  const edge = (from: string, to: string): { from: string; to: string; modules: string[] } => ({
    from,
    to,
    modules: ['M'],
  });

  it('finds a direct cycle of two', () => {
    expect(
      stronglyConnectedComponents({ nodes: ['a', 'b'], edges: [edge('a', 'b'), edge('b', 'a')] }),
    ).toEqual([['a', 'b']]);
  });

  it('finds an indirect cycle of three and leaves the rest as single nodes', () => {
    const components = stronglyConnectedComponents({
      nodes: ['a', 'b', 'c', 'd'],
      edges: [edge('d', 'a'), edge('a', 'b'), edge('b', 'c'), edge('c', 'a')],
    });
    expect(components).toEqual([['a', 'b', 'c'], ['d']]);
  });

  it('returns only single nodes for an acyclic graph', () => {
    const components = stronglyConnectedComponents({
      nodes: ['a', 'b', 'c'],
      edges: [edge('a', 'b'), edge('b', 'c'), edge('a', 'c')],
    });
    expect(components.every((component) => component.length === 1)).toBe(true);
  });

  it('separates two disjoint cycles', () => {
    const components = stronglyConnectedComponents({
      nodes: ['a', 'b', 'c', 'd'],
      edges: [edge('a', 'b'), edge('b', 'a'), edge('c', 'd'), edge('d', 'c'), edge('b', 'c')],
    });
    expect(components).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
  });
});

describe('resolveRemoteTarget', () => {
  const consumer = {
    name: 'shell',
    remotes: [
      { name: 'store', url: 'cart@http://localhost:3002/cart/1.0.0/mf-manifest.json', line: 1 },
      { name: 'odd', url: 'no-at-sign', line: 2 },
    ],
  } as unknown as MicroFrontend;
  const names = new Set(['cart', 'odd', 'shell']);

  it('resolves an alias through the entry name of its URL', () => {
    expect(resolveRemoteTarget(consumer, 'store', names)).toBe('cart');
  });

  it('falls back to the alias and to undeclared names of the store', () => {
    expect(resolveRemoteTarget(consumer, 'odd', names)).toBe('odd');
    expect(resolveRemoteTarget(consumer, 'cart', names)).toBe('cart');
    expect(resolveRemoteTarget(consumer, 'elsewhere', names)).toBeUndefined();
  });
});
