import { resolveRemoteTarget } from '../graph.ts';
import type { Evidence, Finding, MicroFrontend } from '../model.ts';
import type { Rule, RuleContext } from './rule.ts';

/** Semantic version, as defined by semver.org. */
const SEMVER_PATTERN =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

/** The version that means "never released". */
const UNRELEASED_VERSION = '0.0.0';

/**
 * No versioning: a micro frontend's `package.json` version is missing, not
 * semver or `0.0.0`, or a consumer references it with a URL that does not
 * contain its version as a path segment (contract, sections 2.4 and 3.4). One
 * finding per unversioned micro frontend, listing every cause.
 */
export const noVersioningRule: Rule = {
  type: 'no-versioning',
  detect(context: RuleContext): Finding[] {
    return context.store.microFrontends.flatMap((microFrontend) => {
      const evidence = [...packageCauses(microFrontend), ...consumerCauses(microFrontend, context)];
      return evidence.length === 0
        ? []
        : [
            {
              type: 'no-versioning',
              microfrontends: [microFrontend.name],
              message:
                `Micro frontend ${microFrontend.name} is not versioned, so its consumers cannot ` +
                'pin the version they integrate with.',
              evidence,
            },
          ];
    });
  },
};

/**
 * Tells whether a version is a released semantic version.
 *
 * @param version - The version, or `null`.
 * @returns Whether it is valid semver other than `0.0.0`.
 */
export function isReleasedVersion(version: string | null): version is string {
  return version !== null && version !== UNRELEASED_VERSION && SEMVER_PATTERN.test(version);
}

/**
 * Lists what is wrong with a micro frontend's own version.
 *
 * @param microFrontend - The micro frontend.
 * @returns The evidence, empty when the version is fine.
 */
function packageCauses(microFrontend: MicroFrontend): Evidence[] {
  const { packageFile, hasPackageJson, versionLine } = microFrontend.sources;
  const { version } = microFrontend;
  /**
   * Places a cause on the `version` line of the `package.json`.
   *
   * @param detail - The cause.
   * @returns A single evidence entry.
   */
  const at = (detail: string): Evidence[] => [{ file: packageFile, line: versionLine, detail }];
  if (!hasPackageJson) {
    return at('package.json not found');
  }
  if (version === null) {
    return at('package.json has no version');
  }
  if (version === UNRELEASED_VERSION) {
    return at('version is 0.0.0');
  }
  return SEMVER_PATTERN.test(version) ? [] : at(`version "${version}" is not valid semver`);
}

/**
 * Lists the consumers that reference a micro frontend without its version in
 * the URL. When the micro frontend has no released version, any URL without a
 * semver path segment counts.
 *
 * @param provider - The referenced micro frontend.
 * @param context - The rule context.
 * @returns The evidence, one entry per offending remote declaration.
 */
function consumerCauses(provider: MicroFrontend, context: RuleContext): Evidence[] {
  const releasedVersion = isReleasedVersion(provider.version) ? provider.version : null;
  return context.store.microFrontends.flatMap((consumer) =>
    consumer.remotes
      .filter(
        (remote) =>
          resolveRemoteTarget(consumer, remote.name, context.storeNames) === provider.name,
      )
      .filter((remote) => !hasVersionSegment(remote.url, releasedVersion))
      .map((remote) => ({
        file: consumer.sources.configFile,
        line: remote.line,
        detail:
          releasedVersion === null
            ? `${consumer.name} references ${provider.name} with a URL that has no version segment: ${remote.url}`
            : `${consumer.name} references ${provider.name} without its version ${releasedVersion} in the URL: ${remote.url}`,
      })),
  );
}

/**
 * Tells whether a remote URL carries a version as one of its path segments.
 *
 * @param remoteUrl - Remote string, `<entry>@<url>`.
 * @param version - The version to look for, or `null` for any semver.
 * @returns Whether the URL has that version segment.
 */
function hasVersionSegment(remoteUrl: string, version: string | null): boolean {
  const url = remoteUrl.slice(remoteUrl.indexOf('@') + 1);
  const withoutQuery = url.split(/[?#]/)[0] ?? '';
  const pathPart = withoutQuery.replace(/^[a-z][a-z\d+.-]*:\/\/[^/]*/i, '');
  const segments = pathPart.split('/').filter((segment) => segment !== '');
  return version === null
    ? segments.some((segment) => SEMVER_PATTERN.test(segment))
    : segments.includes(version);
}
