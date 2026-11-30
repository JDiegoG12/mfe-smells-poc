/**
 * An error that stops the analysis, such as a configuration that is not
 * literal. The command line maps it to exit code 2 (contract, section 3.1).
 */
export class AnalysisError extends Error {
  /**
   * Creates an analysis error.
   *
   * @param message - What went wrong and, when known, where.
   */
  constructor(message: string) {
    super(message);
    this.name = 'AnalysisError';
  }
}
