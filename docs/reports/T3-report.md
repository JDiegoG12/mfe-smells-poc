# Reporte T3: Analizador `mfe-smells`

## Resumen

Se construyó `packages/analyzer`, la herramienta `mfe-smells`. Sin ejecutar el proyecto analizado, extrae
el modelo de cada microfrontend, construye el grafo de dependencias, detecta los tres anti-patrones
y escribe `report.json`, `report.md` y `graph.mmd`. Sobre las tiendas de T2, encuentra exactamente
los tres anti-patrones de `ground-truth.json` en `store-antipatterns` (código de salida 1) y
ninguno en `store-clean` (código 0), en unos 120 ms por tienda. Reconoce las importaciones de
módulos remotos estáticas y dinámicas, incluido el `import()` dentro de `React.lazy` que usan las
tiendas. Las 86 pruebas unitarias corren sobre ocho mini tiendas propias, con 99,8 % de líneas y
90,6 % de ramas cubiertas.

## Criterios de aceptación

| Criterio                                                                                    | Estado   | Evidencia (archivo o comando)                                                                                                      |
| ------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm analyze fixtures/store-antipatterns` detecta exactamente los 3 anti-patrones y sale 1 | Cumplido | Sección "Hallazgos sobre las tiendas de T2"; `docs/reports/t3-results/store-antipatterns/report.json`                              |
| `pnpm analyze fixtures/store-clean` no produce hallazgos y sale 0                           | Cumplido | `docs/reports/t3-results/store-clean/report.json`: `"findings": []`, `"warnings": []`                                              |
| El analizador no importa ni ejecuta código de las tiendas                                   | Cumplido | Sección "Cómo se garantiza que no se ejecuta nada"; prueba `never executes the files it reads`                                     |
| `report.json` cumple la sección 3.5 y las rutas usan `/`                                    | Cumplido | `test/reporters.test.ts` comprueba las claves y el orden de la sección 3.5 y que no haya `\`; ejecutado en Windows                 |
| `graph.mmd` se ve correctamente en GitHub                                                   | Cumplido | Captura `docs/reports/t3-results/store-antipatterns-graph-on-github.jpg` y enlace en la sección "Grafo"                            |
| Cobertura de al menos 80 %                                                                  | Cumplido | `pnpm test`: 99,76 % de líneas y 90,55 % de ramas; el umbral está en `vitest.config.ts` y hace fallar `pnpm test` si no se alcanza |
| `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan                                           | Cumplido | Sección "Resultado de las verificaciones"                                                                                          |
| Existe `docs/reports/T3-report.md`. PR abierto contra `main`                                | Cumplido | Este archivo; rama `feat/t3-analyzer`                                                                                              |

### Casos que cubren las pruebas unitarias

Las mini tiendas viven en `packages/analyzer/test/projects/` y no dependen de las tiendas de T2.

| Caso pedido por la tarea                                            | Mini tienda      | Prueba                                                         |
| ------------------------------------------------------------------- | ---------------- | -------------------------------------------------------------- |
| Ciclo directo de 2 (un borde por `import()` dentro de `lazy`)       | `direct-cycle`   | `rules.test.ts` > cyclic-dependency                            |
| Ciclo indirecto de 3, con el host fuera del ciclo                   | `indirect-cycle` | `rules.test.ts`, `graph.test.ts`                               |
| Grafo sin ciclos                                                    | `acyclic`        | `rules.test.ts`, `graph.test.ts`                               |
| Hub justo en el umbral, uno por debajo y el host excluido           | `hubs`           | `rules.test.ts` > hub-like-dependency                          |
| Importaciones repartidas en varios archivos (no es hub)             | `hubs` (`c`)     | `rules.test.ts`                                                |
| Versión ausente, `0.0.0`, URL sin versión y uno bien versionado     | `versioning`     | `rules.test.ts` > no-versioning                                |
| Versión no semver, otra versión en la URL y sin `package.json`      | `versioning`     | `rules.test.ts` > no-versioning                                |
| Configuración no literal: error claro y código 2                    | `non-literal`    | `cli.test.ts`, `store-reader.test.ts`, `config-reader.test.ts` |
| Remoto declarado sin uso y remoto no declarado: advertencias        | `warnings`       | `warnings.test.ts`, `cli.test.ts`                              |
| Formas de importación, campos `dts` y `shareStrategy`, no ejecución | `import-forms`   | `import-scanner.test.ts`                                       |

## Hallazgos sobre las tiendas de T2

Ejecutados con `pnpm analyze fixtures/<tienda> --out docs/reports/t3-results/<tienda>`. Los tres
archivos de cada tienda están en [docs/reports/t3-results/](t3-results/).

### `store-antipatterns`: 3 hallazgos, código de salida 1

```text
mfe-smells 0.1.0: analyzed fixtures/store-antipatterns (5 micro frontends, 119 ms)
  finding  cyclic-dependency: cart, catalog
  finding  hub-like-dependency: account
  finding  no-versioning: cart
3 findings, 0 warnings.
```

| Tipo                  | Microfrontends    | Evidencia                                                                                                                                                                         |
| --------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cyclic-dependency`   | `cart`, `catalog` | `cart/src/components/cart-page.tsx:10` importa `catalog/ProductCard` y `catalog/src/components/product-list.tsx:9` importa `cart/MiniCart`, ambos con `import()` dentro de `lazy` |
| `hub-like-dependency` | `account`         | `account/src/components/account-page.tsx` importa módulos de 3 microfrontends: `cart`, `catalog` y `common`                                                                       |
| `no-versioning`       | `cart`            | `cart/package.json` no tiene `version`, y `shell`, `catalog` y `account` lo referencian con una URL sin segmento de versión (cada uno con su archivo y línea)                     |

Coinciden uno a uno con `fixtures/store-antipatterns/ground-truth.json`: mismo `type` y misma
lista ordenada de `microfrontends`. No hay falsas alarmas ni advertencias. Hay 10 aristas.

### `store-clean`: sin hallazgos, código de salida 0

```text
mfe-smells 0.1.0: analyzed fixtures/store-clean (5 micro frontends, 122 ms)
0 findings, 0 warnings.
```

Hay 6 aristas: `shell` hacia `catalog`, `cart` y `account`, y cada uno de esos tres hacia
`common`. Ningún microfrontend que no sea host importa de más de un microfrontend, y todos están
versionados.

### Grafo

[`graph.mmd` de `store-antipatterns` en GitHub](https://github.com/JDiegoG12/mfe-smells-poc/blob/feat/t3-analyzer/docs/reports/t3-results/store-antipatterns/graph.mmd).
Así lo dibuja GitHub: las dos aristas del ciclo van en rojo, los nodos con hallazgos (`account`,
`cart` y `catalog`) tienen fondo rojo claro y el host tiene su propio estilo.

![graph.mmd de store-antipatterns en GitHub](t3-results/store-antipatterns-graph-on-github.jpg)

## Cómo se garantiza que no se ejecuta nada

1. **Solo se parsea.** `module-federation.config.ts` y los archivos de `src/` se cargan en un
   `Project` de ts-morph creado con `skipAddingFilesFromTsConfig`, `skipFileDependencyResolution`
   y `skipLoadingLibFiles`. ts-morph construye el árbol sintáctico y nada más: no compila, no
   resuelve importaciones y no ejecuta. `package.json` se lee con `JSON.parse`, que solo interpreta
   datos.
2. **No hay ninguna vía de ejecución en el código del analizador.** En `packages/analyzer/src` no
   hay `import()` dinámico, `require`, `eval`, `new Function`, `node:vm` ni `child_process`
   (comprobado con `grep`; solo aparecen en comentarios). Los únicos módulos que importa son
   `node:fs`, `node:path`, `node:perf_hooks`, `node:util` y `ts-morph`.
3. **Una prueba lo demuestra.** En la mini tienda `import-forms`, la configuración asigna una
   variable global al cargarse y un archivo de `src/` asigna otra y lanza un error. La prueba
   `never executes the files it reads` analiza esa tienda y comprueba que el análisis termina, que
   las dos variables siguen sin definir y que la importación de ese archivo sí está en el modelo.

## Decisiones tomadas

- **Sin paso de compilación.** Node.js 24.20 ejecuta TypeScript directamente (eliminación de tipos,
  sin avisos), y `tsconfig.base.json` ya tenía `erasableSyntaxOnly`. Las importaciones usan la
  extensión `.ts` (`allowImportingTsExtensions`), el binario `bin/mfe-smells.js` importa
  `src/cli/main.ts` y `pnpm analyze` lo invoca. No hay `dist/` que mantener sincronizado.
- **El lector de configuración solo lee los campos del modelo.** Valida y exige literales en
  `name`, `exposes`, `remotes` y `shared`. Los demás campos (`dts`, `shareStrategy`, `manifest`,
  etc.) no se inspeccionan, así que se aceptan con cualquier valor, también uno no literal, porque
  no afectan al modelo. Sí se rechaza un _spread_ o una clave calculada en el objeto principal,
  porque podría esconder un campo necesario.
- **Qué cuenta como importación de un módulo remoto.** Un especificador `alias/Modulo` en el que
  `alias` es un remoto declarado o el nombre de otro microfrontend de la tienda; lo segundo permite
  detectar remotos no declarados. Por eso `react-dom/client` o `@scope/pkg/x` nunca se confunden
  con remotos. Se reconocen `import ... from`, `export ... from` e `import('...')` con un literal,
  también dentro de `lazy(async () => import(...))`.
- **Lo que no cuenta como importación.** Los archivos `.d.ts` (las tiendas declaran ahí sus tipos
  con `declare module 'cart/MiniCart'`) y los `import type` / `export type`, porque se borran al
  compilar y no crean dependencias en tiempo de ejecución. Tampoco un `import(variable)`, que no se
  puede conocer de forma estática.
- **Resolución de alias.** La arista apunta al microfrontend que indica la URL (`cart@http://...`
  apunta a `cart`), así que un alias distinto del nombre del remoto también se resuelve bien.
- **Regla `no-versioning` con URL.** Si el microfrontend tiene una versión válida, la URL debe
  contener exactamente ese segmento (`/cart/1.0.0/`); si no la tiene, cuenta cualquier URL sin un
  segmento semver. La versión debe cumplir la expresión oficial de semver.org.
- **Evidencia con línea en `package.json`.** La línea es la del campo `version`, o la 1 cuando el
  campo o el archivo no existen.
- **Campos extra en `report.json`.** Cada `remoteImport` lleva `kind` (`static` o `dynamic`) y cada
  `exposes` es `{ name, path }`, porque la sección 3.5 no detalla esos objetos. Las advertencias
  tienen la forma `{ type, microfrontend, message, evidence }`, con los tipos `unused-remote` y
  `undeclared-remote`.
- **Aristas resaltadas con `linkStyle`.** En Mermaid, `classDef` se aplica a nodos. Los nodos con
  hallazgos usan `classDef finding` y las aristas del ciclo usan `linkStyle`, que es la forma
  estándar y la que GitHub dibuja (ver la captura).
- **Módulos.** Se siguen los del diseño sugerido. `config-reader` quedó dividido en
  `config-reader.ts` y `config-literals.ts` (los ayudantes que exigen literales), y además hay
  `package-reader.ts` y `store-reader.ts` (el ensamblado del modelo), para no pasar de 300 líneas
  por archivo. `analyze.ts` es el punto de entrada de la librería, que T4 puede usar sin pasar por
  la línea de comandos.
- **`console` solo en `src/cli/main.ts`.** `runCli` recibe los canales de salida como parámetros,
  así que las pruebas comprueban los códigos de salida sin lanzar procesos.
- **`no-unsafe-class-instance-assignment` desactivada en tres archivos.** ts-morph define sus
  clases con _mixins_ (`class PropertyAssignment extends PropertyAssignmentBase`, donde la base es
  una intersección de constructores) y la regla no puede llegar hasta `Node`, así que marca cada
  `Node.isX(...)` como inseguro. La excepción en `eslint.config.js` cubre solo
  `config-literals.ts`, `config-reader.ts` e `import-scanner.ts` y lleva el motivo.
- **Mini tiendas fuera de ESLint.** `packages/analyzer/test/projects/**` son datos de prueba:
  algunos son inválidos a propósito (configuración no literal, importaciones sin tipos), así que se
  excluyen del lint. `src/cli/main.ts` e `src/index.ts` se excluyen de la cobertura porque solo
  conectan módulos.

## Desviaciones del contrato

Ninguna. Hay dos puntos que conviene revisar:

- **Anti-patrones fuera de `fixtures/store-antipatterns`.** CLAUDE.md dice que no debe haber
  anti-patrones fuera de esa carpeta, pero T3 pide expresamente mini proyectos de prueba con
  ciclos, hubs y microfrontends sin versionar. Viven solo en
  `packages/analyzer/test/projects/`, son datos de prueba y no forman parte de ninguna tienda.
- **`pnpm test` corre ahora con `--coverage`** y quitamos `--passWithNoTests`, para que la cobertura
  mínima se verifique en cada ejecución, como pide la tarea.

## Versiones instaladas

| Librería      | Versión | Dónde                                     |
| ------------- | ------- | ----------------------------------------- |
| `ts-morph`    | 28.0.0  | `packages/analyzer` (dependencia)         |
| `typescript`  | 6.0.3   | `packages/analyzer` (la misma de la raíz) |
| `@types/node` | 24.19.4 | `packages/analyzer` (la misma de la raíz) |

## Resultado de las verificaciones

`pnpm format:check`

```text
All matched files use Prettier code style!
```

`pnpm lint`

```text
$ eslint .
(sin salida: 0 errores, 0 advertencias)
```

`pnpm typecheck`

```text
Scope: 11 of 12 workspace projects
packages/analyzer typecheck: Done
fixtures/store-clean/* y fixtures/store-antipatterns/* typecheck: Done
```

`pnpm test`

```text
 Test Files  8 passed (8)
      Tests  86 passed (86)

Statements   : 99.78% ( 456/457 )
Branches     : 90.55% ( 230/254 )
Functions    : 100% ( 169/169 )
Lines        : 99.76% ( 424/425 )
```

Para confirmar que el umbral funciona, lo subí temporalmente a 100 % y `pnpm test` falló con
`Coverage for lines (99.76%) does not meet "packages/analyzer/src/**/*.ts" threshold (100%)`.

## Pendientes o riesgos

- **`hubThreshold = 3` es provisional**, como dice el contrato: el catálogo no define un valor
  numérico. Se puede cambiar con `--hub-threshold`.
- **Límites conocidos del análisis estático.** No se ven las importaciones con especificador
  calculado (`import(variable)`), ni `require()`, ni los remotos que se cargan en tiempo de
  ejecución con la API del runtime de Module Federation (`loadRemote`). Las tiendas de T2 no usan
  ninguno de estos casos.
- **La configuración debe tener la forma de la sección 2.3.** Una configuración armada de otra
  manera (`export default config` con una variable, por ejemplo) se rechaza con código 2 en lugar
  de analizarse.
- **Commit intermedio con formato menor.** En `feat(analyzer): read the store model without
executing it`, `eslint.config.js` quedó con el comentario de React en la misma línea que la llave
  anterior. Es válido y el commit de pruebas lo corrige.
- **T4** puede importar `analyzeStore` y `buildJsonReport` desde `@mfe-smells/analyzer` en lugar de
  lanzar la línea de comandos.
