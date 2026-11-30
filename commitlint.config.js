/**
 * Commitlint configuration: Conventional Commits with the scopes allowed by CLAUDE.md.
 */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', ['feat', 'fix', 'docs', 'test', 'refactor', 'build', 'ci', 'chore']],
    'scope-empty': [2, 'never'],
    'scope-enum': [2, 'always', ['repo', 'analyzer', 'fixtures', 'evaluation', 'docs', 'ci']],
    'subject-case': [2, 'always', 'lower-case'],
    'subject-empty': [2, 'never'],
    'subject-full-stop': [2, 'never', '.'],
    'header-max-length': [2, 'always', 100],
  },
};
