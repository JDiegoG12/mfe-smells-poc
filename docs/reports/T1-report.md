# Reporte T1: Configuración del repositorio

## Resumen

Se inicializó el repositorio en la rama `main` y se dejó listo el andamiaje de calidad del
proyecto: workspace de pnpm, TypeScript en modo estricto, ESLint plano con los estándares de
`CLAUDE.md`, Prettier, Vitest a nivel de workspace, Conventional Commits validados con commitlint
y husky, e integración continua en GitHub Actions. El repositorio se publicó como público en
`https://github.com/JDiegoG12/mfe-smells-poc` con los cinco topics pedidos y el workflow de CI
quedó en verde. Todavía no hay código funcional, como corresponde a esta tarea.

## Criterios de aceptación

| Criterio                                                          | Estado   | Evidencia (archivo o comando)                                                                                                                                                                                |
| ----------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm install`, `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan | Cumplido | Ejecutados en local sin errores ni advertencias, y de nuevo en CI (run 46326914842, pasos Install dependencies, Lint, Typecheck, Test)                                                                       |
| Un commit con mensaje inválido es rechazado por el hook           | Cumplido | `git commit -m "cosas"` rechazado por `.husky/commit-msg`; salida en la sección "Resultado de las verificaciones". No quedó ningún commit `cosas`                                                            |
| Historial con Conventional Commits y varios commits atómicos      | Cumplido | 8 commits: `chore(repo)`, `build(repo)` x3, `test(repo)`, `ci(ci)`, `docs(repo)`, `docs(docs)` (`git log --oneline`)                                                                                         |
| El repositorio existe en GitHub, es público y CI corre en verde   | Cumplido | `gh repo view` devuelve `"visibility":"PUBLIC"`; `gh run watch 46326914842 --exit-status` terminó en 0 con el job "Lint, typecheck and test" en 24 s                                                         |
| No hay emojis en ningún archivo                                   | Cumplido | Barrido de los 31 archivos rastreados: los únicos caracteres no ASCII son tildes y eñes españolas y los caracteres de caja del árbol de `docs/contract.md`; ninguno coincide con `\p{Extended_Pictographic}` |
| Existe `docs/reports/T1-report.md`                                | Cumplido | Este archivo                                                                                                                                                                                                 |

## Decisiones tomadas

- **TypeScript 6.0.3 en lugar de 7.0.2.** La versión `latest` de TypeScript es 7.0.2, pero
  `typescript-eslint@8.74.0` declara el rango de pares `typescript >=4.8.4 <6.1.0`. Para no quedar
  fuera del rango soportado por el linter (requisito explícito de `CLAUDE.md`: `strictTypeChecked`
  sin advertencias), se fijó 6.0.3, la última estable dentro de ese rango. Conviene revisarlo
  cuando typescript-eslint publique soporte para TypeScript 7.
- **Reglas de React con `@eslint-react/eslint-plugin` 5.30.7 y `eslint-plugin-react-hooks` 7.1.1,
  en vez de `eslint-plugin-react`.** `eslint-plugin-react@7.37.5` solo declara soporte hasta
  ESLint 9.7, mientras que el proyecto usa ESLint 10.16.0; su versión compatible con ESLint 10
  todavía es una release candidate, y solo se permiten versiones estables. Las dos librerías
  elegidas declaran soporte para ESLint 10 y son nativas de configuración plana. Las reglas se
  aplican únicamente a `fixtures/**/*.{ts,tsx}`, como pide la tarea.
- **Vitest con un único archivo raíz en lugar de `projects`.** `vitest.config.ts` en la raíz
  incluye `packages/**` y `evaluation/**`. Se evitó `projects: ['packages/*']` porque hoy no
  existe ningún paquete y un glob sin coincidencias haría fallar el comando; el criterio exige que
  `pnpm test` pase sin pruebas.
- **`pnpm typecheck` en dos tramos:** `tsc --noEmit -p tsconfig.json` para los archivos de
  configuración de la raíz, y `pnpm -r --if-present run typecheck` para los paquetes del
  workspace, que se irán agregando en T2 a T4. Funciona en Windows y en Linux.
- **Convención de booleanos en ESLint.** El prefijo `is`, `has` o `should` se exige con
  `@typescript-eslint/naming-convention` usando `types: ['boolean']` y `format: ['PascalCase']`
  sobre el nombre que sigue al prefijo, que es la forma en que la regla expresa `isHost`.
- **No se lintean los nombres de archivo.** La convención kebab-case de `CLAUDE.md` no se puede
  verificar con ESLint base ni con los plugins instalados; el alcance de la tarea solo pide
  `@typescript-eslint/naming-convention`. Se cumple de forma manual.
- **Carpetas vacías con `.gitkeep`.** `packages/`, `fixtures/`, `evaluation/`, `docs/reports/` y
  `docs/results/` se versionan vacías para que la estructura del contrato exista desde el inicio.
- **Mayores de las acciones de GitHub actualizados.** Se usan `actions/checkout@v7`,
  `actions/setup-node@v7` y `pnpm/action-setup@v6`, los mayores vigentes al momento de escribir el
  workflow. Node se toma de `.nvmrc` (24.20.0) y pnpm se fija en 12.3.4.
- **Hook `pre-commit` adicional.** Además del `commit-msg` exigido, se agregó un `pre-commit` que
  ejecuta `lint-staged`, porque la tarea pide incluir `lint-staged` para formatear al hacer commit.
- **Prettier normalizó los documentos preexistentes.** `pnpm format` reformateó `CLAUDE.md`,
  `docs/contract.md` y los archivos de `docs/tasks/`: relleno de las tablas y marcadores de
  énfasis (de `*topics*` a `_topics_`). El contenido no cambió. Se dejó así, en un commit aparte
  (`docs(docs): apply prettier formatting to the specification documents`), para que
  `pnpm format:check` quede en verde sobre todo el repositorio.

## Desviaciones del contrato

Ninguna. La estructura creada corresponde a la sección 1 del contrato; `packages/analyzer`,
`fixtures/store-*` y el contenido de `evaluation/` se construyen en T2, T3 y T4, y los scripts
`analyze`, `evaluate`, `dev:*` y `test:e2e` de la sección 5 se agregarán en sus tareas, como
indica el punto 11 del alcance de T1.

## Versiones instaladas

Todas fijadas de forma exacta, sin `^` ni `~`.

| Librería                          | Versión |
| --------------------------------- | ------- |
| `typescript`                      | 6.0.3   |
| `eslint`                          | 10.16.0 |
| `@eslint/js`                      | 10.0.1  |
| `typescript-eslint`               | 8.74.0  |
| `eslint-plugin-jsdoc`             | 65.6.1  |
| `eslint-config-prettier`          | 10.1.9  |
| `@eslint-react/eslint-plugin`     | 5.30.7  |
| `eslint-plugin-react-hooks`       | 7.1.1   |
| `globals`                         | 17.14.0 |
| `prettier`                        | 3.10.1  |
| `vitest`                          | 5.1.2   |
| `@vitest/coverage-v8`             | 5.1.2   |
| `husky`                           | 9.1.7   |
| `lint-staged`                     | 17.6.3  |
| `@commitlint/cli`                 | 21.3.0  |
| `@commitlint/config-conventional` | 21.3.0  |
| `@types/node`                     | 24.19.4 |

Entorno usado: Node.js 24.20.0, pnpm 12.3.4, git 2.54.0, GitHub CLI 2.103.2, Windows 11.

## Resultado de las verificaciones

`pnpm install`

```text
Packages: +284
devDependencies: 17 paquetes agregados
Done in 27.3s using pnpm v12.3.4
```

`pnpm lint`

```text
$ eslint .
(sin salida: 0 errores, 0 advertencias)
```

Archivos efectivamente analizados: `eslint.config.js`, `commitlint.config.js` y `vitest.config.ts`
(verificado con `eslint . --debug`). Para comprobar que las reglas se disparan, se linteó un
archivo de prueba temporal con un error de cada clase; la salida fue:

```text
1:8  error  Missing JSDoc comment                       jsdoc/require-jsdoc
1:8  error  Missing return type on function             @typescript-eslint/explicit-function-return-type
2:9  error  Variable name 'Flag' must have one of the following prefixes: is, has, should
                                                        @typescript-eslint/naming-convention
3:7  error  Unnecessary conditional, value is always truthy
                                                        @typescript-eslint/no-unnecessary-condition
```

El archivo de prueba se eliminó y no quedó en el historial.

`pnpm typecheck`

```text
$ tsc --noEmit -p tsconfig.json && pnpm -r --if-present run typecheck
Scope: 0 of 1 workspace projects
(sin errores)
```

`pnpm test`

```text
$ vitest run --passWithNoTests
RUN  v5.1.2
No test files found, exiting with code 0
```

Cobertura: no aplica todavía. El umbral del 80 % de líneas y ramas se configurará en el paquete
`analyzer` en T3.

`pnpm format:check`

```text
Checking formatting...
All matched files use Prettier code style!
```

Rechazo de un mensaje de commit inválido (`git commit -m "cosas"`)

```text
---   --- input ---
cosas
x   subject may not be empty [subject-empty]
x   type may not be empty [type-empty]
x   scope may not be empty [scope-empty]

x   found 3 problems, 0 warnings

husky - commit-msg script failed (code 1)
```

`git log --oneline`

```text
55cfe1c docs(docs): apply prettier formatting to the specification documents
8ee9c4f docs(repo): add readme, mit license and pull request template
b8ea03d ci(ci): run lint, typecheck and test on push and pull request
6fe5ffd build(repo): enforce conventional commits with commitlint and husky
bb09712 test(repo): configure vitest at the workspace level
805a8fa build(repo): add eslint flat config enforcing the code standards
98279d1 build(repo): set up pnpm workspace and typescript baseline
96cb10c chore(repo): add editor, git and prettier base files
```

CI en GitHub Actions

```text
run 46326914842 (push a main) - success
Lint, typecheck and test in 24s
  Install dependencies: ok   Lint: ok   Typecheck: ok   Test: ok
```

## Pendientes o riesgos

- **TypeScript 6.0.3 no es la última estable (7.0.2).** Es una restricción impuesta por el rango
  de pares de `typescript-eslint`. Cuando typescript-eslint soporte TypeScript 7, conviene
  actualizar y volver a correr `pnpm lint` y `pnpm typecheck`.
- **Las reglas de React y el nombrado para `fixtures/` aún no se han ejercitado**, porque todavía
  no existe código React. En T2 pueden aparecer falsos positivos, sobre todo en la regla de
  prefijos de booleanos y en `@typescript-eslint/naming-convention` para las props; de ser así, se
  ajustará el bloque de `fixtures/` de `eslint.config.js` y se documentará.
- **El `projectService` de typescript-eslint necesita que cada paquete nuevo tenga su
  `tsconfig.json`.** Al crear `packages/analyzer` y los microfrontends de `fixtures/` en T2 y T3
  hay que extender `tsconfig.base.json` en cada uno, o el linteo con información de tipos fallará.
- **Sin protección de rama en `main`.** El contrato no la pide, pero a partir de T2 todo pasa por
  PR; si Juan Diego quiere, se puede habilitar una regla que exija el check de CI antes del merge.

## Ajustes posteriores a la revisión

Revisión de T1 aprobada con ajustes. Se aplicaron en la rama `chore/t1-review-fixes`, con un
commit convencional por punto.

| Punto de la revisión                                  | Commit                                                                                |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 1. TSDoc también en funciones internas                | `build(repo): require tsdoc on internal functions and named arrows`                   |
| 2. `no-console` como error, con excepciones acotadas  | `build(repo): forbid console outside the cli and the evaluation script`               |
| 3. `pnpm format:check` en la CI, antes de `lint`      | `ci(ci): check formatting before linting`                                             |
| 4. Quitar `minimumReleaseAgeExclude` y repinear jsdoc | `build(repo): pin eslint-plugin-jsdoc to a version that meets the release age policy` |
| 5. Conservar el prefijo de booleanos en `fixtures/`   | `build(repo): keep the boolean prefix rule inside the fixtures block`                 |
| Hallazgo adicional: preset de react-hooks inservible  | `fix(repo): use the flat react-hooks preset in the fixtures block`                    |

### 1. TSDoc en funciones internas

`jsdoc/require-jsdoc` pasó a `publicOnly: false`, de modo que la documentación ya no se exige solo
en lo exportado. Quedan obligatorias `FunctionDeclaration`, `MethodDefinition`, `ClassDeclaration`
y `ClassExpression`. Las funciones flecha se exigen únicamente a través del contexto
`VariableDeclarator > ArrowFunctionExpression`, es decir cuando se asignan a una variable, y por
eso `ArrowFunctionExpression` queda en `false` en `require`. `FunctionExpression` también se puso
en `false`, por el mismo motivo que las flechas: una expresión de función en línea es un callback,
no una declaración, y exigirle TSDoc llenaría el código de comentarios de ruido.

Comprobado con un archivo de prueba temporal: se marcaron la función interna y la flecha con
nombre, y no se marcó el callback en línea ni el export ya documentado.

```text
11:1   error  Missing JSDoc comment  jsdoc/require-jsdoc   (function interna)
15:20  error  Missing JSDoc comment  jsdoc/require-jsdoc   (flecha asignada a variable)
```

### 2. `no-console`

`no-console` quedó en `error` para todo el repositorio. La única excepción es un bloque posterior
acotado a `packages/analyzer/src/cli/**/*.ts` y `evaluation/src/**/*.ts`, cuyo canal de salida es
la terminal. Comprobado con archivos de prueba temporales en las dos rutas: el archivo bajo
`src/cli/` no reporta `no-console` y uno bajo `src/core/` sí lo reporta.

### 3. `pnpm format:check` en la CI

El workflow ejecuta ahora `Install dependencies`, `Check formatting`, `Lint`, `Typecheck` y
`Test`, en ese orden.

### 4. Por qué existía `minimumReleaseAgeExclude`

El bloque no lo escribí yo: lo agregó **pnpm** a `pnpm-workspace.yaml` durante el `pnpm install`
de T1. pnpm 12 aplica por omisión una política de cadena de suministro llamada `minimumReleaseAge`,
que rechaza cualquier paquete publicado dentro de las últimas 24 horas. `eslint-plugin-jsdoc@65.6.1`
se había publicado el mismo día (2026-11-29T07:19:54Z), así que cayó dentro del corte y pnpm
registró la exclusión por su cuenta para poder continuar. El error se mantuvo porque hice commit
de `pnpm-workspace.yaml` sin volver a leerlo después de la instalación, y el archivo ya había sido
modificado por la herramienta.

El efecto práctico de ese bloque era desactivar la política justo para el paquete que la política
había marcado, que es lo contrario de lo que la política busca. Al eliminarlo, el corte volvió a
hacerse visible:

```text
1 lockfile entries failed verification:
  eslint-plugin-jsdoc@65.6.1 was published at 2026-11-29T07:19:54.000Z,
within the minimumReleaseAge cutoff (2026-11-29T00:15:44.534Z)
```

El corte informado (24 horas exactas) confirma el valor por omisión. La versión estable más
reciente que lo cumple es **65.6.0**, publicada el 2026-11-28T07:44:27Z, y es la que quedó fijada.
Hubo que reconstruir el lockfile (`pnpm clean --lockfile` seguido de `pnpm install`), porque el
anterior seguía conteniendo la entrada rechazada. Tras la reinstalación, `pnpm-workspace.yaml`
quedó con solo la clave `packages` y pnpm no volvió a agregar ninguna exclusión.

Regla para las tareas siguientes: cuando se fije una dependencia, hay que elegir una versión con
más de 24 horas de publicada, y revisar `git diff pnpm-workspace.yaml` después de cada
instalación.

### 5. Prefijo de booleanos en `fixtures/`

El bloque de `fixtures/` recuperó el selector de booleanos
(`types: ['boolean']`, `prefix: ['is', 'has', 'should']`). Comprobado: `const loading = true;`
se reporta y `const isVisible = isOpen;` pasa.

### Hallazgo adicional: el bloque de `fixtures/` no cargaba

Al probar los puntos 2 y 5 con archivos temporales bajo `fixtures/`, ESLint abortaba antes de
lintear:

```text
A config object has a "plugins" key defined as an array of strings.
```

La causa es que los presets de primer nivel de `eslint-plugin-react-hooks` 7.1.1
(`configs.recommended` y `configs['recommended-latest']`) siguen con la forma de eslintrc, y la
forma plana vive en `configs.flat['recommended-latest']`. El bloque de React de T1 usaba el
preset equivocado, así que **cualquier** archivo bajo `fixtures/` habría hecho fallar `pnpm lint`
en T2. En T1 no se detectó porque todavía no existe ningún archivo en esa carpeta y el bloque
nunca se activó. Corregido en `fix(repo): use the flat react-hooks preset in the fixtures block`.

En la misma prueba apareció un segundo problema del mismo bloque: una declaración
`export function ProbePanel()` se rechazaba porque el selector `default` obliga a camelCase y no
había selector `function`. Como `CLAUDE.md` exige PascalCase para los componentes de React, se
agregó `{ selector: 'function', format: ['camelCase', 'PascalCase'] }`. Ambos arreglos se
verificaron con un componente `.tsx` de prueba que quedó sin hallazgos, y todos los archivos de
prueba se eliminaron: no quedan en el historial.

### Verificaciones tras los ajustes

```text
$ pnpm format:check
Checking formatting...
All matched files use Prettier code style!

$ pnpm lint
(sin salida: 0 errores, 0 advertencias)

$ pnpm typecheck
Scope: 0 of 1 workspace projects
(sin errores)

$ pnpm test
No test files found, exiting with code 0
```

Árbol de trabajo limpio. Nota: como `fixtures/` y `packages/` siguen vacíos, los bloques de
ESLint que los cubren solo están verificados con los archivos de prueba temporales descritos
arriba; T2 y T3 son la primera ejecución real.

### Riesgo cerrado

El punto "Sin protección de rama en `main`" de la sección anterior deja de estar pendiente: tras
el merge de este PR se configura la protección de `main` para exigir que el check de CI pase antes
de hacer merge, sin exigir revisiones aprobadas.
