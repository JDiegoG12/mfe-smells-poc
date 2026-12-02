# Reporte T6: Comandos para levantar las tiendas compiladas

## Resumen

Se agregaron los scripts `start:clean` y `start:antipatterns` al `package.json` raíz. Cada uno
compila su tienda y sirve sus 5 microfrontends con los scripts `preview` existentes, mediante
`concurrently`, con los mismos nombres y colores que `dev:*`. Para no duplicar el paso de
compilación, se extrajo en `build:clean` y `build:antipatterns`, que ahora usan tanto `test:e2e:*`
como `start:*`. Se verificó cada tienda por separado, las dos a la vez y la detención con `Ctrl+C`
en consolas reales de PowerShell. El README y el CHANGELOG documentan los comandos.

## Criterios de aceptación

| Criterio                                                                  | Estado   | Evidencia (archivo o comando)                                                                                                      |
| ------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm start:clean` compila, levanta 3000 a 3004 y el shell carga en 3000  | Cumplido | `package.json`; peticiones HTTP y la suite de Playwright contra los servidores encendidos (4 de 4 pruebas)                         |
| `pnpm start:antipatterns` compila, levanta 3100 a 3104 y el shell carga   | Cumplido | Ídem, 4 de 4 pruebas                                                                                                               |
| Los 5 `mf-manifest.json` responden en sus rutas (`cart` sin versión)      | Cumplido | 200 en las 10 URL, con el `name` correcto en cada manifiesto; `cart` de `store-antipatterns` en `/cart/mf-manifest.json`           |
| Las dos tiendas pueden estar encendidas a la vez sin conflicto de puertos | Cumplido | Dos consolas de PowerShell: 10 puertos en escucha con 10 procesos distintos; las dos suites de Playwright pasan en simultáneo      |
| `Ctrl+C` detiene los 5 servidores y no deja procesos ni puertos ocupados  | Cumplido | Evento de consola `Ctrl+C` real enviado a cada consola: 0 puertos en escucha, 0 procesos de `rsbuild` o `concurrently`             |
| Salida por microfrontend con nombre y color, como en `dev:*`              | Cumplido | Mismos `-n` y `-c` de `concurrently`; la salida aparece con los prefijos `[shell]`, `[catalog]`, `[cart]`, `[account]`, `[common]` |
| README en "Uso" y entrada sin publicar en `CHANGELOG.md`                  | Cumplido | `README.md`, subsección "Levantar las tiendas compiladas (recomendado para demostraciones)"; `CHANGELOG.md`, `[Sin publicar]`      |
| `format:check`, `lint`, `typecheck` y `test` pasan                        | Cumplido | Sección "Resultado de las verificaciones"                                                                                          |
| Existe `docs/reports/T6-report.md`. PR abierto contra `main`              | Cumplido | Este archivo; rama `feat/t6-start-scripts`                                                                                         |

## Decisiones tomadas

- **Sin script auxiliar.** Los dos comandos caben como scripts de `package.json`: reutilizan los
  scripts `preview` de cada microfrontend y el mismo patrón de `concurrently` que `dev:*` (`-k`,
  nombres y colores). Un script en TypeScript habría agregado código, pruebas y una forma nueva de
  lanzar procesos sin aportar nada.
- **Compilación extraída en `build:clean` y `build:antipatterns`.** Era la única lógica que se
  habría repetido literalmente (el filtro de pnpm con `--workspace-concurrency=1`). Ahora
  `test:e2e:clean` y `test:e2e:antipatterns` la llaman en lugar de repetirla; su comportamiento no
  cambia.
- **Puertos, rutas y redirección sin cambios.** Ya los definen `server.port`, `server.base` y
  `output.assetPrefix` de cada `rsbuild.config.ts`, y `rsbuild preview` los respeta, igual que en
  las pruebas e2e. La raíz responde `302` hacia `/shell/1.0.0/` en las dos tiendas.
- **`-k` de `concurrently`.** Si un servidor termina (por ejemplo, porque su puerto está ocupado),
  se cierran los demás, para no dejar una tienda a medias.
- **Categorías del CHANGELOG en español.** El archivo usa `[Sin publicar]` y `Agregado`, que
  equivalen a `[Unreleased]` y `Added` de la instrucción.
- **Entradas del CHANGELOG sin hash.** Los PR se integran con _rebase_, que cambia los hashes, así
  que un hash escrito en la rama no coincidiría con el de `main`.
- **Atribución del PR sin emoji**, como en T5, porque CLAUDE.md prohíbe los emojis en los PR.

## Desviaciones del contrato

Ninguna. Los nuevos comandos no cambian nada de lo que define el contrato. La tabla de comandos de
la raíz (sección 5) no lista `start:*` ni `build:*`; no se modificó porque la tarea no lo pide (ver
"Pendientes o riesgos").

## Versiones instaladas

Ninguna librería nueva. Se usa `concurrently` 10.0.7, que ya estaba instalado.

## Resultado de las verificaciones

Equipo: Windows 11, PowerShell 5.1, Node.js 24.20.0, 15,6 GB de RAM con unos 2,3 GB libres al
empezar.

**Cada tienda por separado** (`pnpm start:clean`, luego `pnpm start:antipatterns`):

```text
GET http://localhost:3000/ -> 302 Location: /shell/1.0.0/
GET http://localhost:3000/shell/1.0.0/ -> 200 title=shell - store-clean
GET http://localhost:3001/catalog/1.0.0/mf-manifest.json -> 200 name=catalog
GET http://localhost:3002/cart/1.0.0/mf-manifest.json -> 200 name=cart
GET http://localhost:3003/account/1.0.0/mf-manifest.json -> 200 name=account
GET http://localhost:3004/common/1.0.0/mf-manifest.json -> 200 name=common

GET http://localhost:3100/ -> 302 Location: /shell/1.0.0/
GET http://localhost:3100/shell/1.0.0/ -> 200 title=shell - store-antipatterns
GET http://localhost:3101/catalog/1.0.0/mf-manifest.json -> 200 name=catalog
GET http://localhost:3102/cart/mf-manifest.json -> 200 name=cart
GET http://localhost:3103/account/1.0.0/mf-manifest.json -> 200 name=account
GET http://localhost:3104/common/1.0.0/mf-manifest.json -> 200 name=common
```

**El shell carga en el navegador.** Con los servidores de `start:*` encendidos se ejecutó la suite
de Playwright existente (`pnpm exec playwright test -c tests/e2e/playwright.<tienda>.config.ts`,
que reutiliza los servidores ya encendidos): 4 de 4 pruebas pasan en `store-clean` y 4 de 4 en
`store-antipatterns`, con la URL redirigida a `/shell/1.0.0/`, el encabezado con el mini carrito y
las pantallas de catálogo, carrito y cuenta.

**Las dos tiendas a la vez**, cada una en su propia consola de PowerShell: los 10 puertos (3000 a
3004 y 3100 a 3104) en escucha, cada uno con un proceso distinto, y las 12 URL anteriores
responden. Memoria libre con las dos tiendas encendidas: unos 2,05 GB (unos 280 MB menos que antes
de levantarlas, para los 10 servidores). La memoria no fue un problema.

**Detención con `Ctrl+C`.** Se envió un evento de consola `Ctrl+C` real (`GenerateConsoleCtrlEvent`)
a la consola de cada tienda, primero a `store-clean` y luego a `store-antipatterns`:

```text
after Ctrl+C in store-clean console:        listeners 3000-3004=0, 3100-3104=5
after Ctrl+C in store-antipatterns console: listeners 3000-3004=0, 3100-3104=0
leftover node (rsbuild, concurrently, start:*): 0
```

Cada `Ctrl+C` cerró los 5 servidores de su tienda sin afectar a la otra. También se probó con
`store-clean` desde `cmd`, con el mismo resultado; ahí Windows muestra además "¿Desea terminar el trabajo por lotes (S/N)?",
porque `pnpm` es un archivo `.cmd`, y el README lo explica.

**Comandos del repositorio:**

```text
pnpm format:check   All matched files use Prettier code style!
pnpm lint           sin errores ni advertencias (código de salida 0)
pnpm typecheck      sin errores (código de salida 0)
pnpm test           Test Files 10 passed (10), Tests 111 passed (111)
                    Statements 99.78 %, Branches 90.94 %, Functions 100 %, Lines 99.76 %
```

`git diff main --stat -- packages evaluation fixtures docs/results tests` no muestra cambios: el
analizador, las reglas, las tiendas, la evaluación, los resultados y las pruebas e2e quedan
intactos.

## Pendientes o riesgos

- **Tabla de comandos del contrato.** La sección 5 de `docs/contract.md` no incluye `start:*` ni
  `build:*`. Si Juan Diego quiere que el contrato los liste, es un cambio de una línea en un commit
  aparte.
- **Memoria de `dev:*` no medida.** El README afirma que `start:*` usa menos memoria que `dev:*`
  porque sirve archivos estáticos en lugar de mantener la compilación en memoria. En esta tarea
  solo se midió `start:*` (unos 280 MB para las dos tiendas); no se levantó `dev:*` para comparar,
  para no repetir el problema de memoria de T2.
- **Incidentes de la verificación, no del script.** Un primer lanzamiento con
  `powershell -Command "pnpm start:clean *> archivo"` recibió un `Ctrl+C` espurio al terminar la
  compilación. No se aisló la causa exacta; es la única diferencia con los lanzamientos que
  funcionaron, por lo que se atribuye a esa redirección `*>` de PowerShell 5.1. Sin ella, en una
  consola normal de PowerShell, el comando funciona, como se vio arriba.
  Además, detener las tareas en segundo plano del asistente solo mataba el proceso envoltorio y
  dejaba huérfanos los servidores. Eso no es un `Ctrl+C`: se limpiaron con `taskkill /T` y la
  prueba de detención se hizo con `Ctrl+C` real.
- **Versión y _release_.** No se cambió la versión ni se creó etiqueta; queda a decisión de Juan
  Diego.

## Ajustes posteriores a la revisión

Juan Diego aprobó el PR #6 con estos ajustes, cada uno en su propio commit:

1. **Memoria basada solo en lo observado** (`docs(repo): base the memory comparison on measured
data only`). En la tabla que compara `start:*` con `dev:*` del README, la fila "Memoria" dice
   ahora "unos 280 MB con las dos tiendas encendidas (medido en T6)" para `start:*`, y para `dev:*`
   "mayor: compila en memoria; en T2, diez servidores de desarrollo agotaron la memoria del equipo"
   (episodio registrado en `docs/reports/T2-report.md`). Ya no se afirman cifras sin medir, lo que
   resuelve el pendiente "Memoria de `dev:*` no medida".
2. **Nota "Si un puerto quedó ocupado"** (`docs(repo): explain how to free a port left in use` y
   `docs(repo): limit the port note to the observed failure`). Va justo después de la explicación
   de `Ctrl+C` e incluye `Get-NetTCPConnection -LocalPort <puerto> -State Listen` para ver el
   proceso y `Stop-Process -Id <PID>` para detenerlo. El primer borrador ponía como ejemplos
   cerrar la ventana de la terminal o la terminal integrada de un editor, casos que no se
   comprobaron; el segundo commit deja solo el caso observado en T6: terminar únicamente el
   proceso padre deja los servidores encendidos y con sus puertos.
3. **Contrato, sección 5** (`docs(docs): list the build and start scripts in the contract`). La
   tabla de comandos de la raíz incluye `build:clean` / `build:antipatterns` y `start:clean` /
   `start:antipatterns`, lo que resuelve el pendiente "Tabla de comandos del contrato".

Verificaciones después de los ajustes: `pnpm format:check`, `pnpm lint`, `pnpm typecheck` y
`pnpm test` (ver abajo).

```text
pnpm format:check   All matched files use Prettier code style!
pnpm lint           código de salida 0, sin errores ni advertencias
pnpm typecheck      código de salida 0
pnpm test           Test Files 10 passed (10), Tests 111 passed (111)
                    Statements 99.78 %, Branches 90.94 %, Lines 99.76 %
```
