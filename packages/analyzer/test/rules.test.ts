import { describe, expect, it } from 'vitest';

import { analyzeStore } from '../src/analyze.ts';
import type { Finding } from '../src/model.ts';
import { joinNames, type Rule } from '../src/rules/rule.ts';
import { isReleasedVersion } from '../src/rules/no-versioning.ts';
import { analyzeProject, PROJECTS_DIRECTORY } from './helpers.ts';

/**
 * Returns the findings of one type for a mini project.
 *
 * @param project - The project's directory name.
 * @param type - The finding type.
 * @param hubThreshold - Hub threshold to use.
 * @returns The matching findings.
 */
function findingsOf(project: string, type: string, hubThreshold?: number): Finding[] {
  const parameters = hubThreshold === undefined ? {} : { hubThreshold };
  return analyzeProject(project, parameters).findings.filter((finding) => finding.type === type);
}

describe('cyclic-dependency', () => {
  it('detects a direct cycle of two, with a dynamic import inside React.lazy as evidence', () => {
    expect(findingsOf('direct-cycle', 'cyclic-dependency')).toEqual([
      {
        type: 'cyclic-dependency',
        microfrontends: ['a', 'b'],
        message: expect.stringContaining('a and b depend on each other') as string,
        evidence: [
          { file: 'a/src/use-b.ts', line: 1, detail: 'imports b/B' },
          { file: 'b/src/use-a.tsx', line: 3, detail: 'imports a/A (dynamic import)' },
        ],
      },
    ]);
  });

  it('detects an indirect cycle of three and leaves the host outside', () => {
    const [finding] = findingsOf('indirect-cycle', 'cyclic-dependency');
    expect(finding?.microfrontends).toEqual(['a', 'b', 'c']);
    expect(finding?.evidence.map((entry) => entry.file)).toEqual([
      'a/src/use.ts',
      'b/src/use.ts',
      'c/src/use.ts',
    ]);
  });

  it('reports nothing for an acyclic graph', () => {
    expect(findingsOf('acyclic', 'cyclic-dependency')).toEqual([]);
  });
});

describe('hub-like-dependency', () => {
  it('detects a file exactly at the threshold, and nothing below it or in the host', () => {
    expect(findingsOf('hubs', 'hub-like-dependency')).toEqual([
      {
        type: 'hub-like-dependency',
        microfrontends: ['a'],
        message: expect.stringContaining('a/src/hub-page.ts') as string,
        evidence: [
          {
            file: 'a/src/hub-page.ts',
            line: 1,
            detail: 'imports modules of 3 micro frontends: b, c, d',
          },
        ],
      },
    ]);
  });

  it('counts per file, so imports spread over several files are not a hub', () => {
    const microfrontends = findingsOf('hubs', 'hub-like-dependency').flatMap(
      (finding) => finding.microfrontends,
    );
    expect(microfrontends).not.toContain('c');
    expect(microfrontends).not.toContain('shell');
  });

  it('follows the threshold parameter', () => {
    const names = findingsOf('hubs', 'hub-like-dependency', 2).flatMap(
      (finding) => finding.microfrontends,
    );
    expect(names).toEqual(['a', 'b']);
    expect(findingsOf('hubs', 'hub-like-dependency', 4)).toEqual([]);
  });
});

describe('no-versioning', () => {
  const findings = findingsOf('versioning', 'no-versioning');
  const detailsOf = (name: string): string[] =>
    findings
      .find((finding) => finding.microfrontends[0] === name)
      ?.evidence.map((entry) => entry.detail) ?? [];

  it('reports a missing version, together with the unversioned URL of its consumer', () => {
    expect(detailsOf('absent')).toEqual([
      'package.json has no version',
      expect.stringContaining(
        'shell references absent with a URL that has no version segment',
      ) as string,
    ]);
  });

  it('reports 0.0.0, a version that is not semver and a missing package.json', () => {
    expect(detailsOf('zero')).toEqual(['version is 0.0.0']);
    // "latest" in the URL is not a version segment either, so both causes are listed.
    expect(detailsOf('notsemver')).toEqual([
      'version "latest" is not valid semver',
      expect.stringContaining(
        'shell references notsemver with a URL that has no version segment',
      ) as string,
    ]);
    expect(detailsOf('nopackage')[0]).toBe('package.json not found');
  });

  it('reports a URL without the version, or with another version', () => {
    expect(detailsOf('unversionedurl')).toEqual([
      expect.stringContaining(
        'shell references unversionedurl without its version 1.0.0 in the URL',
      ) as string,
    ]);
    expect(detailsOf('wrongversion')).toEqual([
      expect.stringContaining('without its version 2.0.0') as string,
    ]);
  });

  it('does not report a correctly versioned micro frontend, nor a host nobody consumes', () => {
    const names = findings.flatMap((finding) => finding.microfrontends);
    expect(names).not.toContain('correct');
    expect(names).not.toContain('shell');
    expect(findings.find((finding) => finding.microfrontends[0] === 'zero')?.evidence[0]).toEqual({
      file: 'zero/package.json',
      line: 3,
      detail: 'version is 0.0.0',
    });
  });

  it.each([
    ['1.0.0', true],
    ['2.1.3-beta.1+build.5', true],
    ['0.0.0', false],
    ['1.0', false],
    [null, false],
  ])('treats %s as released: %s', (version, expected) => {
    expect(isReleasedVersion(version)).toBe(expected);
  });
});

describe('rule extensibility', () => {
  it('runs any rule that follows the Rule interface, without touching the others', () => {
    const everyHost: Rule = {
      type: 'example-rule',
      detect: ({ store }) =>
        store.microFrontends
          .filter((microFrontend) => microFrontend.isHost)
          .map((host) => ({
            type: 'example-rule',
            microfrontends: [host.name],
            message: 'host',
            evidence: [],
          })),
    };
    const result = analyzeStore({
      storePath: 'acyclic',
      cwd: PROJECTS_DIRECTORY,
      rules: [everyHost],
    });
    expect(result.findings.map((finding) => finding.type)).toEqual(['example-rule']);
  });

  it('joins names in English', () => {
    expect(joinNames([])).toBe('');
    expect(joinNames(['a'])).toBe('a');
    expect(joinNames(['a', 'b', 'c'])).toBe('a, b and c');
  });
});
