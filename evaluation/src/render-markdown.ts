import type { EvaluationReport } from './evaluate.ts';
import type { StoreEvaluation } from './evaluate-store.ts';
import type { AntiPatternEntry, MatchCounts, Ratio } from './metrics.ts';

/**
 * Renders `evaluation.md`, in Spanish because it is documentation for people
 * (CLAUDE.md, section 3).
 *
 * @param report - The evaluation report.
 * @returns The Markdown document.
 */
export function renderEvaluationMarkdown(report: EvaluationReport): string {
  const sections = [
    '# Evaluación de mfe-smells',
    environmentSection(report),
    ...report.stores.map(storeSection),
    totalSection(report),
    metricsSection(),
    discrepanciesSection(report.stores),
    limitationsSection(report.parameters.hubThreshold),
  ];
  return `${sections.join('\n\n')}\n`;
}

/**
 * Formats a ratio with two decimals and a percentage, or `N/A`.
 *
 * @param value - The ratio.
 * @returns The formatted ratio.
 */
export function formatRatio(value: Ratio): string {
  if (value === 'N/A') {
    return 'N/A';
  }
  return `${decimal(value, 2)} (${decimal(value * 100, 1)} %)`;
}

/**
 * Formats a number with a decimal comma, as Spanish text expects.
 *
 * @param value - The number.
 * @param digits - Decimal digits.
 * @returns The formatted number.
 */
function decimal(value: number, digits: number): string {
  return value.toFixed(digits).replace('.', ',');
}

/**
 * Renders the date, the versions and the machine.
 *
 * @param report - The evaluation report.
 * @returns The Markdown section.
 */
function environmentSection(report: EvaluationReport): string {
  const { environment, parameters } = report;
  return [
    '## Condiciones de la ejecución',
    '',
    `- Fecha: ${report.generatedAt}`,
    `- Node.js: ${environment.nodeVersion}`,
    `- Analizador: mfe-smells ${environment.analyzerVersion}`,
    `- Sistema operativo: ${environment.os.platform} ${environment.os.release} (${environment.os.arch})`,
    `- Procesador: ${environment.cpu.model}, ${String(environment.cpu.logicalCores)} núcleos lógicos`,
    `- Memoria: ${decimal(environment.totalMemoryGiB, 1)} GiB`,
    `- Umbral del hub: ${String(parameters.hubThreshold)}`,
    `- Corridas por tienda: ${String(parameters.runsPerStore)}`,
    '',
    'Estos datos se leen de Node.js (`os.platform()`, `os.release()`, `os.cpus()`), no se escriben a mano.',
  ].join('\n');
}

/**
 * Renders the table of one store.
 *
 * @param store - The store evaluation.
 * @returns The Markdown section.
 */
function storeSection(store: StoreEvaluation): string {
  const { timing } = store;
  const rows: [string, string][] = [
    ...countRows(store.counts),
    ['Precisión', formatRatio(store.precision)],
    ['Exhaustividad', formatRatio(store.recall)],
    ['Tiempo de análisis, mediana', `${decimal(timing.medianMs, 1)} ms`],
    ['Tiempo de análisis, mínimo', `${decimal(timing.minMs, 1)} ms`],
    ['Tiempo de análisis, máximo', `${decimal(timing.maxMs, 1)} ms`],
    ['Mismos hallazgos en todas las corridas', store.isDeterministic ? 'sí' : 'no'],
    ['Advertencias de configuración', String(store.warningCount)],
  ];
  return [
    `## Tienda \`${store.store}\``,
    '',
    table(['Métrica', 'Valor'], rows),
    '',
    `Esperados (\`ground-truth.json\`): ${entryList(store.expected)}`,
    '',
    `Encontrados por el analizador: ${entryList(store.found)}`,
  ].join('\n');
}

/**
 * Renders the totals over every store.
 *
 * @param report - The evaluation report.
 * @returns The Markdown section.
 */
function totalSection(report: EvaluationReport): string {
  const { total } = report;
  const rows: [string, string][] = [
    ...countRows(total.counts),
    ['Precisión', formatRatio(total.precision)],
    ['Exhaustividad', formatRatio(total.recall)],
    ['Tiempo de análisis, suma de medianas', `${decimal(total.medianTimeSumMs, 1)} ms`],
  ];
  return ['## Total', '', table(['Métrica', 'Valor'], rows)].join('\n');
}

/**
 * Builds the VP, FP and FN rows.
 *
 * @param counts - The counts.
 * @returns Three table rows.
 */
function countRows(counts: MatchCounts): [string, string][] {
  return [
    ['Aciertos (VP)', String(counts.truePositives)],
    ['Falsas alarmas (FP)', String(counts.falsePositives)],
    ['Omisiones (FN)', String(counts.falseNegatives)],
  ];
}

/**
 * Explains each metric in one line.
 *
 * @returns The Markdown section.
 */
function metricsSection(): string {
  return [
    '## Qué significa cada métrica',
    '',
    '- **VP (acierto):** hallazgo con una entrada en `ground-truth.json` del mismo tipo y con la misma lista de microfrontends.',
    '- **FP (falsa alarma):** hallazgo sin pareja en `ground-truth.json`.',
    '- **FN (omisión):** entrada de `ground-truth.json` que ningún hallazgo encontró.',
    '- **Precisión = VP / (VP + FP):** qué parte de lo que reporta el analizador es real; `N/A` si no reportó nada.',
    '- **Exhaustividad = VP / (VP + FN):** qué parte de los anti-patrones reales encontró; `N/A` si no había ninguno.',
    '- **Tiempo de análisis:** mediana, mínimo y máximo de las corridas de cada tienda, medidos alrededor de `analyzeStore`.',
  ].join('\n');
}

/**
 * Lists every false positive and false negative, which are findings of the
 * evaluation in themselves: the rules are never tuned to make them disappear.
 *
 * @param stores - The store evaluations.
 * @returns The Markdown section.
 */
function discrepanciesSection(stores: StoreEvaluation[]): string {
  const lines = stores.flatMap((store) => [
    ...store.match.falsePositives.map(
      (entry) => `- \`${store.store}\`, falsa alarma: ${entryText(entry)}`,
    ),
    ...store.match.falseNegatives.map(
      (entry) => `- \`${store.store}\`, omisión: ${entryText(entry)}`,
    ),
  ]);
  const body =
    lines.length === 0
      ? 'Ninguna. Los hallazgos coinciden exactamente con `ground-truth.json` en todas las tiendas.'
      : lines.join('\n');
  return ['## Diferencias con las respuestas correctas', '', body].join('\n');
}

/**
 * States the limits of the evaluation.
 *
 * @param hubThreshold - The hub threshold in use.
 * @returns The Markdown section.
 */
function limitationsSection(hubThreshold: number): string {
  return [
    '## Limitaciones',
    '',
    '- **Los anti-patrones son sintéticos.** Se introdujeron a propósito en `store-antipatterns`, marcados y documentados, por quien escribió también el analizador. Una coincidencia perfecta muestra que las reglas detectan lo que el contrato define, no que detecten los anti-patrones tal como aparecen en proyectos reales.',
    `- **El umbral del hub es provisional.** \`hubThreshold = ${String(hubThreshold)}\` no viene del catálogo de anti-patrones, que no define un valor numérico; con otro umbral, \`hub-like-dependency\` cambiaría.`,
    '- **Los resultados no se generalizan a proyectos reales.** Son dos tiendas pequeñas, de 5 microfrontends, con configuraciones literales y una sola forma de nombrar los remotos. Proyectos reales con configuraciones calculadas, remotos cargados en tiempo de ejecución o importaciones con especificadores dinámicos quedan fuera de lo que el análisis estático puede ver.',
    '- **Muestra mínima.** Con 3 anti-patrones esperados en total, cada acierto o error mueve las métricas en una tercera parte; los porcentajes no tienen valor estadístico.',
    '- **Los tiempos dependen del equipo.** Se miden en la máquina descrita arriba e incluyen el arranque de ts-morph en la primera corrida; por eso se reporta la mediana.',
  ].join('\n');
}

/**
 * Formats a list of anti-patterns for a sentence.
 *
 * @param entries - The entries.
 * @returns The list, or "ninguno".
 */
function entryList(entries: AntiPatternEntry[]): string {
  return entries.length === 0 ? 'ninguno.' : `${entries.map(entryText).join('; ')}.`;
}

/**
 * Formats one anti-pattern as `type (a, b)`.
 *
 * @param entry - The entry.
 * @returns Its text.
 */
function entryText(entry: AntiPatternEntry): string {
  return `\`${entry.type}\` (${entry.microfrontends.join(', ')})`;
}

/**
 * Renders a two column Markdown table.
 *
 * @param headers - Column headers.
 * @param rows - Table rows.
 * @returns The Markdown table.
 */
function table(headers: [string, string], rows: [string, string][]): string {
  return [headers, ['---', '---'] as [string, string], ...rows]
    .map((cells) => `| ${cells.join(' | ')} |`)
    .join('\n');
}
