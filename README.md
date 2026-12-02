# mfe-smells-poc

Prueba de concepto que detecta **anti-patrones estructurales en arquitecturas de microfrontends
basadas en Module Federation** mediante análisis estático, sin ejecutar el sistema analizado.
Incluye la herramienta `mfe-smells`, dos tiendas de ejemplo y una mini-evaluación reproducible.

## Contenido

1. [Contexto académico](#contexto-académico)
2. [Problema](#problema)
3. [Qué hace la herramienta](#qué-hace-la-herramienta)
4. [Anti-patrones detectados](#anti-patrones-detectados)
5. [Requisitos e instalación en Windows](#requisitos-e-instalación-en-windows)
6. [Uso](#uso)
7. [Resultados de la evaluación](#resultados-de-la-evaluación)
8. [Estructura del repositorio](#estructura-del-repositorio)
9. [Decisiones de diseño y limitaciones](#decisiones-de-diseño-y-limitaciones)
10. [Trabajo futuro](#trabajo-futuro)
11. [Convenciones del proyecto](#convenciones-del-proyecto)
12. [Cómo citar y licencia](#cómo-citar-y-licencia)

## Contexto académico

| Campo       | Valor                                        |
| ----------- | -------------------------------------------- |
| Curso       | Arquitectura de Microservicios               |
| Universidad | Universidad del Cauca                        |
| Autor       | Juan Diego Gómez Garcés                      |
| Docente     | W. Libardo Pantoja Y.                        |
| Tipo        | Prueba de concepto académica (versión 0.1.0) |

### Propuesta de proyecto de grado

Esta prueba de concepto se relaciona con la propuesta de proyecto de grado del autor:

- **Título:** "Detección automática de anti-patrones estructurales en arquitecturas de
  microfrontends basadas en Module Federation mediante análisis estático".
- **Pregunta de investigación**, formulada con el método GQM: "¿En qué medida un enfoque de
  análisis estático permite detectar automáticamente anti-patrones estructurales en arquitecturas
  de microfrontends basadas en Module Federation, en términos de precisión, exhaustividad y costo
  de análisis?"
- **Objetivo general:** "Desarrollar y evaluar un enfoque de análisis estático para la detección
  automática de anti-patrones estructurales en arquitecturas de microfrontends basadas en Module
  Federation."
- **Objetivos específicos:**
  - **OE1.** Caracterizar los anti-patrones de microfrontends susceptibles de detección mediante
    análisis estático, a partir de la literatura y del catálogo de Silva et al. (2025), definiendo
    para cada uno una regla de detección y la información que requiere.
  - **OE2.** Diseñar e implementar una herramienta prototipo que extraiga la estructura de un
    proyecto de microfrontends a partir de su código y de la configuración de Module Federation, y
    que aplique las reglas de detección definidas.
  - **OE3.** Construir un conjunto de referencia de proyectos de microfrontends, sintéticos con
    anti-patrones introducidos y repositorios públicos, etiquetado con los anti-patrones que
    contiene.
  - **OE4.** Evaluar la herramienta frente al conjunto de referencia en términos de precisión,
    exhaustividad y tiempo de análisis, y analizar las causas de sus errores de detección.

### Relación de esta PoC con la propuesta

Esta PoC es una **versión mínima de OE1 a OE4** que demuestra la factibilidad del enfoque:

| Objetivo | Qué cubre esta PoC                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------ |
| OE1      | 3 anti-patrones del catálogo, cada uno con su regla estática y la información que necesita             |
| OE2      | La herramienta `mfe-smells`, que lee el código y la configuración de Module Federation sin ejecutarlos |
| OE3      | 2 proyectos sintéticos (`store-clean` y `store-antipatterns`), etiquetados con `ground-truth.json`     |
| OE4      | La mini-evaluación: precisión, exhaustividad y tiempo de análisis sobre esos 2 proyectos               |

La sección [Trabajo futuro](#trabajo-futuro) indica lo que queda para el proyecto de grado.

La especificación técnica completa, que es la fuente de verdad del proyecto, está en
[`docs/contract.md`](docs/contract.md).

## Problema

Las arquitecturas de microfrontends dividen una interfaz web en partes que equipos distintos
desarrollan y despliegan de forma independiente. Esa independencia se pierde con facilidad: un
microfrontend que importa a otro que a su vez lo importa, una pantalla que integra fragmentos de
muchos microfrontends o un microfrontend que se publica sin versión acoplan los despliegues y
vuelven frágil el sistema. Silva, Rodrigues y Conte (2025) recopilaron estos problemas en un
catálogo de 12 anti-patrones de microfrontends, presentado en ICSE 2025
([repositorio del catálogo](https://github.com/nabsonp/micro-frontends-anti-patterns)). El
catálogo describe los anti-patrones, pero no ofrece una herramienta que los detecte. Estos
defectos son de **arquitectura**, no de ejecución: la aplicación funciona, así que las pruebas
habituales no los encuentran, y revisarlos a mano no escala cuando crece el número de
microfrontends.

## Qué hace la herramienta

`mfe-smells` recibe la carpeta de un proyecto con varios microfrontends y, **sin ejecutar ni
importar su código**, lo lee como árbol sintáctico con [ts-morph](https://ts-morph.com/):

```mermaid
flowchart LR
  step_project["Proyecto de microfrontends<br/>(carpeta de la tienda)"]
  step_read["Lectura estática<br/>module-federation.config.ts,<br/>package.json e imports de src/"]
  step_graph["Grafo de dependencias<br/>nodos: microfrontends<br/>aristas: módulos importados"]
  step_rules["Reglas<br/>cyclic-dependency<br/>hub-like-dependency<br/>no-versioning"]
  step_reports["Reportes<br/>report.json, report.md,<br/>graph.mmd"]
  step_project --> step_read --> step_graph --> step_rules --> step_reports
```

1. **Descubre** los microfrontends: cada subcarpeta directa con un `module-federation.config.ts`.
2. **Lee** de cada uno su nombre, módulos expuestos, remotos y dependencias compartidas (de la
   configuración de Module Federation, que debe estar escrita con valores literales), su versión
   (de `package.json`) y las importaciones de módulos remotos de `src/`, estáticas
   (`import ... from 'cart/MiniCart'`) y dinámicas (`lazy(() => import('cart/MiniCart'))`).
3. **Construye el grafo**: hay una arista `A -> B` si el código de A importa al menos un módulo
   de B.
4. **Aplica las reglas** de la tabla siguiente.
5. **Escribe** `report.json` (formato de la sección 3.5 del contrato), `report.md` (resumen
   legible) y `graph.mmd` (grafo en Mermaid con los hallazgos resaltados), y termina con el código
   `0` si no hay hallazgos, `1` si los hay y `2` si hubo un error de análisis.

También informa dos advertencias que no son anti-patrones: un remoto declarado que el código no
usa y una importación de un remoto no declarado.

## Anti-patrones detectados

La PoC implementa tres de los 12 anti-patrones del catálogo, los que se pueden reconocer en la
estructura del proyecto.

| Anti-patrón           | Definición del catálogo (resumida)                                                                                   | Regla estática usada                                                                                                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cyclic-dependency`   | Dos o más microfrontends dependen entre sí, directa o indirectamente                                                 | Componentes fuertemente conexos del grafo con más de un nodo (algoritmo de Tarjan). Un hallazgo por componente                                                                             |
| `hub-like-dependency` | Una pantalla de un microfrontend integra fragmentos de varios otros y se vuelve un punto central de interdependencia | Un archivo de un microfrontend que **no es el host** importa módulos de al menos `hubThreshold` microfrontends distintos (3 por defecto). El host se excluye porque componer es su función |
| `no-versioning`       | Los microfrontends no están versionados                                                                              | La `version` de `package.json` falta, no es semver o es `0.0.0`, o algún consumidor lo referencia con una URL que no contiene esa versión como segmento de ruta                            |

## Requisitos e instalación en Windows

| Herramienta | Versión usada | Para qué                            |
| ----------- | ------------- | ----------------------------------- |
| Windows     | 10 u 11       | Sistema operativo de referencia     |
| Node.js     | 24.20.0       | Ejecuta el analizador y las tiendas |
| pnpm        | 12.3.4        | Gestor de paquetes del workspace    |
| Git         | 2.54.0        | Clonar el repositorio               |

Todos los comandos se escriben en PowerShell.

1. **Instala Node.js 24.20.0** desde <https://nodejs.org/> (instalador `.msi`) o con
   [nvm-windows](https://github.com/coreybutler/nvm-windows). El archivo `.nvmrc` del repositorio
   indica la versión.

   ```powershell
   nvm install 24.20.0
   nvm use 24.20.0
   node --version   # v24.20.0
   ```

2. **Activa pnpm 12.3.4** con Corepack, que viene con Node.js 24 y toma la versión del campo
   `packageManager` de `package.json`. Si PowerShell pide permisos, ábrelo como administrador.

   ```powershell
   corepack enable pnpm
   pnpm --version   # 12.3.4
   ```

3. **Clona el repositorio e instala las dependencias.**

   ```powershell
   git clone https://github.com/JDiegoG12/mfe-smells-poc.git
   cd mfe-smells-poc
   pnpm install
   ```

4. **Comprueba que todo funciona.** Los tres comandos deben terminar sin errores; `pnpm test`
   corre las pruebas unitarias del analizador y de la evaluación y exige 80 % de cobertura.

   ```powershell
   pnpm lint
   pnpm typecheck
   pnpm test
   ```

5. **(Opcional) Instala el navegador de Playwright**, solo si vas a correr las pruebas de
   navegador (`pnpm test:e2e`).

   ```powershell
   pnpm exec playwright install chromium
   ```

## Uso

### Levantar las tiendas de ejemplo

Cada comando levanta los 5 microfrontends de una tienda con servidores de desarrollo. Detenlos
con `Ctrl+C`. Levanta una tienda a la vez: diez servidores de desarrollo juntos consumen mucha
memoria.

```powershell
pnpm dev:clean          # store-clean:        http://localhost:3000
pnpm dev:antipatterns   # store-antipatterns: http://localhost:3100
```

La raíz redirige a `/shell/1.0.0/`. Las dos tiendas funcionan igual en el navegador: los
anti-patrones no son errores visibles, y por eso hace falta el análisis estático. Los puertos de
cada microfrontend están en [`docs/contract.md`](docs/contract.md#25-puertos) y en el README de
cada tienda ([`store-clean`](fixtures/store-clean/README.md),
[`store-antipatterns`](fixtures/store-antipatterns/README.md)).

### Levantar las tiendas compiladas (recomendado para demostraciones)

Cada comando compila los 5 microfrontends de una tienda y luego los sirve ya compilados, todos a la
vez, con la salida de cada uno identificada por su nombre y su color. Queda encendido hasta que lo
detengas.

```powershell
pnpm start:clean          # store-clean:        http://localhost:3000
pnpm start:antipatterns   # store-antipatterns: http://localhost:3100
```

| Tienda               | URL                     | Microfrontends (puertos) | Rutas de los microfrontends                   |
| -------------------- | ----------------------- | ------------------------ | --------------------------------------------- |
| `store-clean`        | <http://localhost:3000> | 3000 a 3004              | `/<nombre>/1.0.0/`                            |
| `store-antipatterns` | <http://localhost:3100> | 3100 a 3104              | `/<nombre>/1.0.0/`, salvo `cart`, en `/cart/` |

La raíz de cada tienda redirige a `/shell/1.0.0/`. En `store-antipatterns`, `cart` se sirve sin
versión en la ruta porque es uno de sus anti-patrones (`no-versioning`).

**Para detener una tienda**, pulsa `Ctrl+C` en su terminal: se cierran los 5 servidores juntos y
quedan libres sus puertos. Si usas `cmd` en lugar de PowerShell, Windows pregunta
"¿Desea terminar el trabajo por lotes (S/N)?": responde `S`; los servidores ya se detuvieron.

**Si un puerto quedó ocupado.** `Ctrl+C` cierra los 5 servidores juntos. Si el comando se
detiene de otra forma, por ejemplo terminando solo el proceso padre (`pnpm`) desde el Administrador
de tareas o desde otra herramienta, los servidores no reciben la orden de cerrarse: quedan
encendidos sin terminal y conservan sus puertos (así ocurrió durante la verificación de T6). El
siguiente `start:*` falla entonces porque el puerto está en uso. Para encontrar el proceso que lo
ocupa y detenerlo, en PowerShell:

```powershell
Get-NetTCPConnection -LocalPort 3100 -State Listen | Select-Object LocalPort, OwningProcess
Stop-Process -Id <PID>   # el número de la columna OwningProcess
```

Cambia `3100` por el puerto que corresponda (3000 a 3004 o 3100 a 3104).

Como usan puertos distintos, puedes levantar las dos tiendas a la vez, cada una en su propia
terminal, para mostrarlas lado a lado.

En qué se diferencian de `pnpm dev:clean` y `pnpm dev:antipatterns`:

| Aspecto               | `start:clean` / `start:antipatterns`                      | `dev:clean` / `dev:antipatterns`                                                               |
| --------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Compilación           | Previa: compila la tienda antes de servirla               | Bajo demanda: cada servidor compila mientras arranca                                           |
| Carga en el navegador | Inmediata: sirve archivos estáticos ya compilados         | Más lenta la primera vez, mientras los servidores compilan                                     |
| Memoria               | Unos 280 MB con las dos tiendas encendidas (medido en T6) | Mayor: compila en memoria; en T2, diez servidores de desarrollo agotaron la memoria del equipo |
| Cambios en el código  | Requieren detener y volver a ejecutar el comando          | Se recargan solos; útil para desarrollar las tiendas                                           |

Para una demostración en vivo conviene `start:*`; para modificar las tiendas, `dev:*`.

Para comprobar que ambas tiendas cargan, compiladas, en un navegador real:

```powershell
pnpm test:e2e
```

### Ejecutar el analizador

No hace falta levantar las tiendas: el analizador solo lee archivos.

```text
pnpm analyze <ruta-a-la-tienda> [--out <carpeta>] [--hub-threshold <n>]
```

| Opción            | Por defecto           | Descripción                                                        |
| ----------------- | --------------------- | ------------------------------------------------------------------ |
| `--out`           | `./mfe-smells-report` | Carpeta donde se escriben `report.json`, `report.md` y `graph.mmd` |
| `--hub-threshold` | `3`                   | Microfrontends distintos que debe importar un archivo para ser hub |
| `--help`          |                       | Muestra la ayuda                                                   |

Sobre la tienda con anti-patrones (código de salida `1`):

```text
> pnpm analyze fixtures/store-antipatterns
mfe-smells 0.1.0: analyzed fixtures/store-antipatterns (5 micro frontends, 124 ms)
  finding  cyclic-dependency: cart, catalog
  finding  hub-like-dependency: account
  finding  no-versioning: cart
3 findings, 0 warnings. Reports written to ./mfe-smells-report
```

Sobre la tienda limpia (código de salida `0`):

```text
> pnpm analyze fixtures/store-clean
mfe-smells 0.1.0: analyzed fixtures/store-clean (5 micro frontends, 126 ms)
0 findings, 0 warnings. Reports written to ./mfe-smells-report
```

pnpm muestra además `Command failed with exit code 1` cuando hay hallazgos: es el código de
salida esperado, útil para fallar un pipeline de integración continua. Con una ruta inválida o una
configuración que no es literal, el analizador explica el error y sale con `2`. Los tiempos varían
según el equipo.

Un extracto del `report.md` generado:

```text
## Findings

| Type | Micro frontends | Message |
| --- | --- | --- |
| cyclic-dependency | cart, catalog | Micro frontends cart and catalog depend on each other, directly or indirectly, ... |
| hub-like-dependency | account | Micro frontend account integrates fragments of at least 3 other micro frontends in account/src/components/account-page.tsx, ... |
| no-versioning | cart | Micro frontend cart is not versioned, so its consumers cannot pin the version they integrate with. |
```

### Ejecutar la evaluación

```powershell
pnpm evaluate
```

Analiza cada tienda 10 veces, compara los hallazgos con su `ground-truth.json` y escribe en
[`docs/results/`](docs/results/) `evaluation.json`, `evaluation.md` y una copia de los tres
reportes de cada tienda. Salida:

```text
store-clean: VP 0, FP 0, FN 0, precision N/A, recall N/A, median 35.8 ms
store-antipatterns: VP 3, FP 0, FN 0, precision 1,00 (100,0 %), recall 1,00 (100,0 %), median 35.34 ms
total: precision 1,00 (100,0 %), recall 1,00 (100,0 %)
Results written to docs/results
```

Cada ejecución sobrescribe los archivos publicados en `docs/results/` (cambian al menos la fecha y
los tiempos). Los hallazgos y las métricas deben ser los mismos.

## Resultados de la evaluación

Un hallazgo es un acierto (VP) si `ground-truth.json` tiene una entrada con el mismo tipo y la
misma lista de microfrontends; los hallazgos sin pareja son falsas alarmas (FP) y las entradas sin
pareja son omisiones (FN). Resultados publicados (Windows, AMD Ryzen 7 7445HS, Node.js 24.20.0):

| Tienda               | VP  | FP  | FN  | Precisión | Exhaustividad | Tiempo (mediana de 10) |
| -------------------- | --- | --- | --- | --------- | ------------- | ---------------------- |
| `store-clean`        | 0   | 0   | 0   | N/A       | N/A           | 35,8 ms                |
| `store-antipatterns` | 3   | 0   | 0   | 1,00      | 1,00          | 35,3 ms                |
| **Total**            | 3   | 0   | 0   | 1,00      | 1,00          | 71,1 ms                |

En `store-clean` no hay nada que acertar ni que reportar, así que la precisión y la exhaustividad
no están definidas y se reportan como `N/A`. El detalle, las condiciones de la ejecución y las
limitaciones están en [`docs/results/evaluation.md`](docs/results/evaluation.md).

Grafo de `store-antipatterns` generado por el analizador
([`graph.mmd`](docs/results/store-antipatterns/graph.mmd)). Las aristas del ciclo van en rojo, los
nodos con hallazgos tienen fondo rojo claro y el host tiene su propio estilo:

```mermaid
flowchart LR
  mfe_account["account<br/>1.0.0"]
  mfe_cart["cart<br/>no version"]
  mfe_catalog["catalog<br/>1.0.0"]
  mfe_common["common<br/>1.0.0"]
  mfe_shell["shell<br/>1.0.0 (host)"]
  mfe_account -->|"MiniCart"| mfe_cart
  mfe_account -->|"ProductCard"| mfe_catalog
  mfe_account -->|"Button, PriceTag"| mfe_common
  mfe_cart -->|"ProductCard"| mfe_catalog
  mfe_cart -->|"Button, PriceTag"| mfe_common
  mfe_catalog -->|"MiniCart"| mfe_cart
  mfe_catalog -->|"Button, PriceTag"| mfe_common
  mfe_shell -->|"AccountPage"| mfe_account
  mfe_shell -->|"CartPage, MiniCart"| mfe_cart
  mfe_shell -->|"ProductList"| mfe_catalog
  linkStyle 3,5 stroke:#c0392b,stroke-width:3px
  classDef finding fill:#fdecea,stroke:#c0392b,stroke-width:2px,color:#1a1a1a
  classDef host fill:#eef3f8,stroke:#4a6785,color:#1a1a1a
  class mfe_shell host
  class mfe_account,mfe_cart,mfe_catalog finding
```

En `store-clean` el grafo no tiene ciclos: `shell` hacia `catalog`, `cart` y `account`, y cada uno de
ellos hacia `common` ([`graph.mmd`](docs/results/store-clean/graph.mmd)).

## Estructura del repositorio

```text
mfe-smells-poc/
├── packages/analyzer/          herramienta mfe-smells (CLI y librería)
│   ├── bin/mfe-smells.js       punto de entrada de la línea de comandos
│   ├── src/                    lectura, grafo, reglas (rules/), reportes (reporters/) y CLI (cli/)
│   └── test/                   pruebas unitarias y mini tiendas de prueba (test/projects/)
├── fixtures/
│   ├── store-clean/            tienda de 5 microfrontends sin anti-patrones
│   └── store-antipatterns/     la misma tienda con 3 anti-patrones intencionales
├── evaluation/                 mini-evaluación (pnpm evaluate) y sus pruebas
├── tests/e2e/                  pruebas de navegador con Playwright
├── docs/
│   ├── contract.md             especificación técnica (fuente de verdad)
│   ├── tasks/                  especificación de cada tarea (T1 a T6)
│   ├── reports/                reporte de cada tarea
│   └── results/                resultados de la evaluación
├── .github/                    integración continua y plantilla de pull request
├── CHANGELOG.md                historial de cambios por versión
├── CLAUDE.md                   reglas de trabajo del repositorio
└── LICENSE                     licencia MIT
```

Cada tienda tiene `shell` (host), `catalog`, `cart`, `account` y `common`, y un
`ground-truth.json` con los anti-patrones que contiene. Cada punto donde se introduce un
anti-patrón está marcado con `// INTENTIONAL ANTI-PATTERN: <tipo> (see ground-truth.json)`.

## Decisiones de diseño y limitaciones

### Decisiones de diseño

- **Análisis estático puro.** El analizador construye el árbol sintáctico con ts-morph y nunca
  importa ni ejecuta el código analizado; una prueba unitaria lo verifica con archivos que
  fallarían si se ejecutaran. Así puede analizar un proyecto sin instalarlo, compilarlo ni
  desplegarlo.
- **La arista sale del código, no de la configuración.** Un remoto declarado pero no usado no crea
  dependencia (se reporta como advertencia); lo que cuenta es lo que el código importa.
- **El host se excluye de `hub-like-dependency`**, porque componer pantallas de varios
  microfrontends por ruta es su función.
- **La evaluación usa el analizador como librería**, sin lanzar procesos, y repite cada análisis
  10 veces para reportar la mediana del tiempo y comprobar que los hallazgos no cambian.

### Evidencia práctica del daño de `cyclic-dependency`

Durante la construcción de las tiendas (tarea T2, ver
[`docs/reports/T2-report.md`](docs/reports/T2-report.md)) el ciclo entre `catalog` y `cart` no se
quedó en un problema teórico. Con la estrategia de dependencias compartidas por defecto de Module
Federation 2.0 (`version-first`), el runtime carga al arrancar la entrada de **todos** los remotos
para negociar las versiones de `react`; con el ciclo `catalog` <-> `cart` esa inicialización
termina esperándose a sí misma. El resultado fue que **`store-antipatterns` compilada quedaba en
blanco**: todas las peticiones respondían 200, no había ningún error en la consola y `#root` quedaba
vacío en 4 de 4 cargas. `store-clean`, sin el ciclo, funcionaba con la misma configuración.

Para que la tienda con anti-patrones pudiera ejecutarse, ambas tiendas usan
`shareStrategy: 'loaded-first'` (solo se inicializa lo que se usa), y los bordes del ciclo se
consumen con `React.lazy(async () => import(...))`. Las dos tiendas llevan el mismo valor para que
sigan difiriendo solo en los anti-patrones. Este episodio es evidencia práctica de por qué el
catálogo considera dañina la dependencia cíclica: acopla la inicialización de los microfrontends
hasta el punto de producir un fallo silencioso, sin mensaje de error, que solo un análisis de la
estructura habría anticipado. Si alguien quita `loaded-first` o vuelve estáticos esos `import`, la
tienda vuelve a quedar en blanco.

### Limitaciones

- **Umbral provisional.** `hubThreshold = 3` no viene del catálogo, que no define un valor
  numérico. Se puede cambiar con `--hub-threshold`, y con otro valor `hub-like-dependency`
  cambiaría.
- **Solo Module Federation.** El analizador entiende la configuración de
  `@module-federation/rsbuild-plugin` (`createModuleFederationConfig`) y el especificador
  `<remoto>/<módulo>`. Otras formas de componer microfrontends (single-spa, iframes, Web
  Components cargados por URL, import maps) quedan fuera.
- **Configuraciones literales.** La configuración de Module Federation debe estar escrita con
  valores literales; una configuración calculada, con funciones o con variables de entorno se
  rechaza con código `2`. Tampoco se ven `import(variable)`, `require()` ni los remotos cargados
  en tiempo de ejecución con `loadRemote`.
- **Anti-patrones sintéticos.** Los anti-patrones de `store-antipatterns` se introdujeron a
  propósito, por el mismo autor del analizador. Una coincidencia perfecta muestra que las reglas
  detectan lo que el contrato define, no que detecten los anti-patrones tal como aparecen en
  proyectos reales. Con 3 anti-patrones esperados, las métricas no tienen valor estadístico.
- **Tres de doce.** Solo se cubren los anti-patrones estructurales del catálogo que se pueden
  reconocer en la configuración y en los `import`.

## Trabajo futuro

Esta PoC demuestra que el enfoque es factible. Lo que sigue, alineado con los objetivos
específicos de la propuesta de proyecto de grado:

1. **Ampliar las reglas a más anti-patrones del catálogo (OE1).** Caracterizar los demás
   anti-patrones de Silva, Rodrigues y Conte (2025) que se puedan detectar con análisis estático y
   definir para cada uno su regla de detección y la información que requiere.
2. **Construir el conjunto de referencia (OE3)** con proyectos sintéticos con anti-patrones
   introducidos y con repositorios públicos de microfrontends con Module Federation, etiquetados con
   los anti-patrones que contienen.
3. **Evaluar sobre ese conjunto (OE4):** medir precisión, exhaustividad y tiempo de análisis, y
   analizar las causas de cada falsa alarma y de cada omisión.
4. **Calibrar el umbral del hub** con los datos del conjunto de referencia en lugar de un valor
   provisional.
5. **Ampliar lo que se puede leer (OE2):** configuraciones no literales (evaluación parcial
   segura), otros empaquetadores (webpack, Vite) y otras formas de composición de microfrontends.

## Convenciones del proyecto

- **Conventional Commits**, validados con commitlint y husky:
  `tipo(alcance): descripción en imperativo y en minúscula`. Tipos `feat`, `fix`, `docs`, `test`,
  `refactor`, `build`, `ci` y `chore`; alcances `repo`, `analyzer`, `fixtures`, `evaluation`,
  `docs` y `ci`. Ejemplo: `feat(analyzer): detect cyclic dependencies between micro frontends`.
- **Estándares de código.** TypeScript en modo `strict` sin `any`; ESLint plano con
  `typescript-eslint` en `strictTypeChecked` y Prettier; funciones de máximo 40 líneas,
  complejidad 10, profundidad 3, 4 parámetros y 300 líneas por archivo; TSDoc obligatorio en las
  funciones; identificadores, comentarios y commits en inglés y documentación en español; sin
  emojis. La cobertura mínima del analizador es 80 % de líneas y ramas.
- **Flujo de ramas.** Una rama por tarea (`feat/t3-analyzer`, por ejemplo), un pull request contra
  `main` con la plantilla del repositorio y un reporte en `docs/reports/`. `main` está protegida:
  el merge exige que la integración continua (formato, lint, tipos y pruebas) pase.
- **Comandos de la raíz:** `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`,
  `pnpm analyze`, `pnpm evaluate`, `pnpm dev:clean`, `pnpm dev:antipatterns`, `pnpm start:clean`,
  `pnpm start:antipatterns`, `pnpm build:clean`, `pnpm build:antipatterns`, `pnpm format` y
  `pnpm format:check`.

Las reglas completas están en [`CLAUDE.md`](CLAUDE.md) y el historial de cambios en
[`CHANGELOG.md`](CHANGELOG.md).

## Cómo citar y licencia

Para citar esta prueba de concepto (APA, 7.ª edición):

> Gómez Garcés, J. D. (2026). _mfe-smells-poc: Detección estática de anti-patrones en
> arquitecturas de microfrontends basadas en Module Federation_ (Versión 0.1.0) [Software].
> Universidad del Cauca. https://github.com/JDiegoG12/mfe-smells-poc

Catálogo de anti-patrones en el que se basa:

> Silva, N., Rodrigues, E., & Conte, T. (2025). A catalog of micro frontends anti-patterns. En
> _Proceedings of the IEEE/ACM 47th International Conference on Software Engineering (ICSE 2025)_.
> IEEE. https://doi.org/10.1109/ICSE55347.2025.00079

Distribuido bajo la licencia MIT. Consulta el archivo [LICENSE](LICENSE).
