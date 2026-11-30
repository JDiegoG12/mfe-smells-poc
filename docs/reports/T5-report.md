# Reporte T5: Documentación final y versión 0.1.0

## Resumen

Se reescribió `README.md` con las 13 secciones que pide la tarea, se agregó `CHANGELOG.md` en
formato _Keep a Changelog_ a partir de los Conventional Commits y se confirmó la versión `0.1.0` del
analizador. El README incluye, como pidió Juan Diego, el hallazgo de T2 sobre la tienda compilada
en blanco, presentado como evidencia práctica del daño de `cyclic-dependency`. Se siguió el README
en un clon limpio de la rama y dio los mismos resultados. Antes de la tarea se ignoró la
configuración local del asistente y se hizo merge del PR #4. La etiqueta `v0.1.0` y el _release_
quedan pendientes de la confirmación de Juan Diego.

## Criterios de aceptación

| Criterio                                                                                 | Estado   | Evidencia (archivo o comando)                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Una persona que clona el repositorio puede seguir el README sin ayuda y obtener lo mismo | Cumplido | Clon limpio de `docs/t5-readme-release` en una carpeta temporal: `pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm analyze` sobre las dos tiendas y `pnpm evaluate` dan los resultados del README (sección "Resultado de las verificaciones") |
| Todos los enlaces del README funcionan y los diagramas Mermaid se ven en GitHub          | Cumplido | Los 11 enlaces relativos apuntan a archivos existentes; las 33 anclas internas existen en la página de GitHub; los dos diagramas se dibujan en GitHub (comprobado en el navegador)                                                                            |
| Sin emojis en ningún archivo del repositorio, verificado con una búsqueda                | Cumplido | Script de Node con `\p{Extended_Pictographic}`, `\p{Regional_Indicator}`, U+FE0F y U+200D sobre `git ls-files --cached --others --exclude-standard`: 356 archivos, 0 líneas (detalle abajo)                                                                   |
| Existe `docs/reports/T5-report.md`. PR abierto contra `main`                             | Cumplido | Este archivo; rama `docs/t5-readme-release`                                                                                                                                                                                                                   |

Requisitos del alcance:

| Requisito                                                                     | Dónde                                                                                                     |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| README con las 13 secciones, en español y sin emojis                          | `README.md` (título y descripción, más un índice de las secciones 2 a 13)                                 |
| Diagrama Mermaid del flujo proyecto -> lectura -> grafo -> reglas -> reportes | `README.md`, "Qué hace la herramienta"                                                                    |
| Tabla de anti-patrones con definición del catálogo y regla estática           | `README.md`, "Anti-patrones detectados"                                                                   |
| Grafo de `store-antipatterns` en los resultados                               | `README.md`, "Resultados de la evaluación" (copia de `docs/results/store-antipatterns/graph.mmd`)         |
| Hallazgo de T2 sobre `shareStrategy` como evidencia del daño del ciclo        | `README.md`, "Decisiones de diseño y limitaciones" > "Evidencia práctica del daño de `cyclic-dependency`" |
| `CHANGELOG.md` en formato _Keep a Changelog_                                  | `CHANGELOG.md`                                                                                            |
| Versión `0.1.0` en `packages/analyzer/package.json`                           | Ya estaba en `0.1.0` desde T3; no hubo que cambiarla                                                      |
| Etiqueta `v0.1.0` y _release_, solo con confirmación                          | **Pendiente**, por instrucción de Juan Diego                                                              |

### Trabajo previo pedido por Juan Diego

1. En `feat/t4-evaluation`: `.claude/settings.local.json` en `.gitignore` y `.claude` en
   `.prettierignore` (`build(repo): ignore the local assistant configuration`). Ningún archivo de
   `.claude/` estaba rastreado por git.
2. Merge del PR #4 con `gh pr merge 4 --rebase --delete-branch` cuando la CI estuvo en verde, y
   `main` local actualizada. El primer intento lo rechazó la protección de `main` porque la
   segunda ejecución de la CI (la del evento `pull_request`) seguía en curso; al terminar en verde,
   el merge pasó.

## Decisiones tomadas

- **Relación con la propuesta de grado redactada de forma general.** El repositorio no contiene la
  propuesta de proyecto de grado ni sus objetivos. El README la presenta como el estudio de
  factibilidad de esa propuesta y deriva el trabajo futuro de las limitaciones medidas, sin
  inventar objetivos concretos. Ver "Pendientes o riesgos".
- **Cita del catálogo verificada.** La referencia APA usa el título, los autores y el DOI
  publicados: Silva, N., Rodrigues, E. y Conte, T. (2025), _A catalog of micro frontends
  anti-patterns_, ICSE 2025, doi 10.1109/ICSE55347.2025.00079. El catálogo tiene 12 anti-patrones,
  y el README aclara que la PoC cubre tres.
- **pnpm con Corepack.** La instalación en Windows usa `corepack enable pnpm`, que toma la versión
  exacta del campo `packageManager`, en lugar de `npm install --global pnpm`, para no recurrir a
  npm (CLAUDE.md lo prohíbe para el proyecto).
- **Salidas de ejemplo reales.** Las salidas del README son las de `pnpm analyze` y
  `pnpm evaluate` ejecutados en esta tarea, con la ruta de salida por defecto
  (`./mfe-smells-report`).
- **CHANGELOG construido a mano a partir del historial.** No se instaló ningún generador: el
  historial cabe en una sola versión y la tarea no pide automatizarlo. Cada entrada lleva el hash
  corto del commit; `feat` va en "Agregado", `fix` en "Corregido" y el resto según su efecto.
- **Nodos del diagrama de flujo renombrados.** La primera versión usaba `graph` como identificador
  de nodo, que en Mermaid es palabra reservada, y GitHub mostraba "Unable to render rich
  display". Se detectó al revisar la página en el navegador y se corrigió con identificadores
  `step_*` (`fix(docs): rename the flow diagram nodes so github renders them`).
- **Atribución del PR sin emoji.** La plantilla de atribución de la herramienta incluye un emoji;
  se omitió porque CLAUDE.md prohíbe los emojis en los PR.

## Desviaciones del contrato

Ninguna.

## Versiones instaladas

Ninguna librería nueva.

## Resultado de las verificaciones

Búsqueda de emojis (script de Node; `grep -P` no sirve en este Git Bash porque el locale no es
UTF-8 y falla en silencio, así que se descartó):

```text
const pattern = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u{FE0F}\u{200D}]/u;
git ls-files -z --cached --others --exclude-standard | node find-emoji.mjs
356 files scanned, 0 lines with emojis
```

El mismo script, sobre un archivo de control con un emoji, lo detectó (1 línea), así que la
búsqueda no es vacía por error.

`pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`

```text
All matched files use Prettier code style!
$ eslint .            (0 errores, 0 advertencias)
packages/analyzer typecheck: Done
evaluation typecheck: Done
 Test Files  10 passed (10)
      Tests  111 passed (111)
Lines        : 99.76% ( 424/425 )
Branches     : 90.94% ( 231/254 )
```

Clon limpio de la rama siguiendo el README:

```text
pnpm install        Done in 6.9s using pnpm v12.3.4
pnpm lint / typecheck / test   sin errores, 111 pruebas
pnpm analyze fixtures/store-antipatterns
  finding  cyclic-dependency: cart, catalog
  finding  hub-like-dependency: account
  finding  no-versioning: cart
3 findings, 0 warnings. Reports written to ./mfe-smells-report   (código 1)
pnpm analyze fixtures/store-clean
0 findings, 0 warnings. Reports written to ./mfe-smells-report   (código 0)
pnpm evaluate
store-clean: VP 0, FP 0, FN 0, precision N/A, recall N/A, median 32.66 ms
store-antipatterns: VP 3, FP 0, FN 0, precision 1,00 (100,0 %), recall 1,00 (100,0 %), median 29.9 ms
total: precision 1,00 (100,0 %), recall 1,00 (100,0 %)
```

`pnpm test:e2e`

```text
[store-clean]        4 passed (15.2s)
[store-antipatterns] 4 passed (14.6s)
```

## Pendientes o riesgos

- **Etiqueta `v0.1.0` y _release_ en GitHub.** No se crearon. Después del merge de este PR, y solo
  con la confirmación de Juan Diego: `git tag v0.1.0` sobre `main`, `git push origin v0.1.0` y
  `gh release create v0.1.0` con notas en español tomadas de la sección `[0.1.0]` de
  `CHANGELOG.md`. Los enlaces de comparación al final del CHANGELOG funcionan desde ese momento.
- **Revisar la relación con la propuesta de grado.** Las secciones "Contexto académico" y "Trabajo
  futuro" describen la propuesta en términos generales. Si Juan Diego quiere citar sus objetivos
  textuales, hay que ajustar esas dos secciones.
- **Los README de las tiendas no tienen tildes** (`diseno`, `proposito`) y el de
  `store-antipatterns` muestra los `import` del ciclo como estáticos cuando en el código son
  `React.lazy(async () => import(...))`. Vienen de T2 y quedan fuera del alcance de T5; conviene
  corregirlos en un cambio aparte.
- **Los tiempos del README son de una máquina concreta.** Se publican con la descripción del equipo
  y el README advierte que varían.

## Ajustes posteriores a la revisión

La revisión del PR #5 se aprobó con ajustes. Se aplicaron en la rama `docs/t5-readme-release`, con
un commit convencional por cambio.

| Punto de la revisión                                                      | Commit                                                                                 |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1. Datos reales de la propuesta de grado en "Contexto académico"          | `docs(repo): add the degree proposal to the academic context`                          |
| 2. "Trabajo futuro" alineado con los objetivos específicos                | `docs(repo): align the future work with the degree proposal objectives`                |
| 3. Ortografía del README de `store-clean`                                 | `docs(fixtures): fix the spanish spelling of the store-clean readme`                   |
| 3. Ortografía e importaciones reales en el README de `store-antipatterns` | `docs(fixtures): fix the store-antipatterns readme spelling and show its lazy imports` |
| 4. Esta sección                                                           | `docs(docs): record the post-review adjustments in the t5 report`                      |

### 1. Contexto académico

Se agregaron el docente (W. Libardo Pantoja Y.) y una subsección "Propuesta de proyecto de grado"
con el título, la pregunta de investigación formulada con GQM, el objetivo general y los
objetivos específicos OE1 a OE4, con el texto entregado por Juan Diego. Una tabla nueva, "Relación
de esta PoC con la propuesta", indica que la PoC es una versión mínima de OE1 a OE4 (3 reglas, la
herramienta `mfe-smells`, 2 proyectos sintéticos y la mini-evaluación) que demuestra la
factibilidad. Con esto se cierra el pendiente "Revisar la relación con la propuesta de grado".

### 2. Trabajo futuro

Se eliminó la comparación con la opinión de desarrolladores. La lista quedó así: ampliar las
reglas a más anti-patrones del catálogo (OE1), construir el conjunto de referencia con proyectos
sintéticos y repositorios públicos etiquetados (OE3), medir precisión, exhaustividad, tiempo y
causas de error sobre él (OE4), calibrar el umbral del hub y ampliar lo que se puede leer (OE2).
También se quitó el punto "Integrarlo al flujo de trabajo de los equipos" (publicación del paquete
y uso en CI), porque no corresponde a ninguno de los objetivos de la propuesta y la sección debía
quedar alineada con ellos.

### 3. README de las tiendas

- Se corrigieron todas las tildes y la ortografía de `fixtures/store-clean/README.md` y
  `fixtures/store-antipatterns/README.md` (por ejemplo "diseño", "según", "módulos", "versión",
  "análisis").
- En `store-antipatterns`, las tablas del ciclo y del hub muestran ahora las líneas reales del
  código: `const MiniCart = lazy(async () => import('cart/MiniCart'));` y
  `const ProductCard = lazy(async () => import('catalog/ProductCard'));`. Un párrafo explica por
  qué se usan `React.lazy` e `import()` dinámico (enlazando el reporte de T2) y que para el
  analizador la dependencia es la misma. En el hub se aclara que los `import` estáticos de
  `common/Button` y `common/PriceTag` vienen de `store-clean` y se mantienen.
- Con esto se cierra el pendiente "Los README de las tiendas no tienen tildes".

### Verificaciones tras los ajustes

```text
pnpm format:check   All matched files use Prettier code style!
pnpm lint           0 errores, 0 advertencias
pnpm typecheck      packages/analyzer, evaluation y los 10 microfrontends: Done
pnpm test           10 archivos, 111 pruebas; líneas 99,76 %, ramas 90,94 %
Emojis              357 archivos, 0 líneas (mismo script de Node)
Enlaces             los enlaces relativos de README.md y del README de store-antipatterns existen
```

### Integración y versión

Tras el merge de este PR se crea la etiqueta `v0.1.0` sobre `main` y el _release_ en GitHub, con
la confirmación de Juan Diego dada en la revisión.
