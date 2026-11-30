import { describe, expect, it } from 'vitest';

import { analyzeProject } from './helpers.ts';

describe('collectWarnings', () => {
  const result = analyzeProject('warnings');

  it('warns about a declared remote the code never imports', () => {
    expect(result.warnings).toContainEqual({
      type: 'unused-remote',
      microfrontend: 'shell',
      message: 'shell declares the remote b but its code never imports it.',
      evidence: [
        {
          file: 'shell/module-federation.config.ts',
          line: 7,
          detail: expect.stringContaining('declares b: b@http://localhost') as string,
        },
      ],
    });
  });

  it('warns about an import of a remote that is not declared', () => {
    expect(result.warnings).toContainEqual({
      type: 'undeclared-remote',
      microfrontend: 'shell',
      message: 'shell imports modules of c, which is not declared in its remotes.',
      evidence: [{ file: 'shell/src/app.ts', line: 2, detail: 'imports c/C' }],
    });
  });

  it('does not turn warnings into findings', () => {
    expect(result.warnings).toHaveLength(2);
    expect(result.findings).toEqual([]);
  });

  it('has no warnings for a store whose remotes are all declared and used', () => {
    expect(analyzeProject('acyclic').warnings).toEqual([]);
  });
});
