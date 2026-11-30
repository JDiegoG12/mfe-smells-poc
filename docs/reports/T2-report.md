# Reporte T2: Proyectos de ejemplo (fixtures)

## Resumen

Se construyeron las dos tiendas como aplicaciones reales de React, Rsbuild y Module Federation
2.0: `store-clean` con cinco microfrontends sin anti-patrones, y `store-antipatterns` identica
salvo los tres anti-patrones intencionales. Cada microfrontend tiene su `package.json`,
`tsconfig.json` que extiende `tsconfig.base.json`, `rsbuild.config.ts` y un
`module-federation.config.ts` escrito solo con valores literales. Se agregaron los
`ground-truth.json`, los scripts `dev:clean` y `dev:antipatterns`, la suite de Playwright y un
`README.md` por tienda. **`pnpm test:e2e` quedo sin verificar en esta sesion**: el sistema detuvo
la ejecucion por falta de memoria, como se detalla mas abajo.

## Criterios de aceptación

| Criterio                                                                            | Estado            | Evidencia (archivo o comando)                                                                                                                                                 |
| ----------------------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev:clean` y `pnpm dev:antipatterns` levantan las tiendas en 3000 y 3100      | Cumplido          | Ambos scripts ejecutados; `http://localhost:3000/` y `http://localhost:3100/` responden 302 a `/shell/1.0.0/`, que responde 200 y renderiza el encabezado con el mini carrito |
| `pnpm test:e2e` pasa para ambas tiendas                                             | **Sin verificar** | Ver "Pendientes o riesgos". La ultima ejecucion la detuvo el sistema por falta de memoria                                                                                     |
| En `store-clean` ningun microfrontend que no sea host importa de mas de 2 distintos | Cumplido          | `catalog`, `cart` y `account` solo importan de `common`; tabla de importaciones mas abajo                                                                                     |
| En `store-clean` no hay importaciones cruzadas entre `catalog` y `cart`             | Cumplido          | `grep -rn "from 'cart/\|from 'catalog/" fixtures/store-clean/catalog/src fixtures/store-clean/cart/src` no devuelve nada; se comunican con `CustomEvent`                      |
| `store-antipatterns` difiere de `store-clean` solo en los tres anti-patrones        | Cumplido          | Lista completa de diferencias mas abajo                                                                                                                                       |
| Ambas configuraciones de Module Federation usan solo valores literales              | Cumplido          | Los 10 `module-federation.config.ts` solo contienen cadenas, booleanos y objetos literales; sin variables, funciones ni `process.env`                                         |
| `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan                                   | Cumplido          | Salidas en "Resultado de las verificaciones"                                                                                                                                  |
| Los componentes cumplen los limites de tamano y tienen TSDoc                        | Cumplido          | `pnpm lint` aplica `max-lines-per-function` 40, `max-lines` 300, `complexity` 10 y `jsdoc/require-jsdoc` sobre `fixtures/`, sin errores                                       |
| Existe `docs/reports/T2-report.md` con las versiones de React, Rsbuild y MF         | Cumplido          | Este archivo, seccion "Versiones instaladas"                                                                                                                                  |
| PR abierto contra `main`                                                            | Cumplido          | Rama `feat/t2-fixtures`                                                                                                                                                       |

### Importaciones de modulos remotos por microfrontend

| Microfrontend  | `store-clean` importa de     | `store-antipatterns` importa de     |
| -------------- | ---------------------------- | ----------------------------------- |
| `shell` (host) | `catalog`, `cart`, `account` | `catalog`, `cart`, `account`        |
| `catalog`      | `common`                     | `common`, **`cart`**                |
| `cart`         | `common`                     | `common`, **`catalog`**             |
| `account`      | `common`                     | `common`, **`catalog`**, **`cart`** |
| `common`       | nada                         | nada                                |

En `store-clean` ninguna pantalla que no sea del host integra fragmentos de mas de un
microfrontend, muy por debajo del umbral de 3 del anti-patron `hub-like-dependency`.

## Diferencias entre las dos tiendas

Aparte de la identidad de la tienda, que es inevitable, **toda** diferencia corresponde a uno de
los tres anti-patrones. Los dos arboles se generaron a partir de las mismas plantillas justamente
para que esto se pueda afirmar archivo por archivo.

### Identidad de la tienda (no son anti-patrones)

| Archivo                         | Diferencia                                              |
| ------------------------------- | ------------------------------------------------------- |
| `*/package.json`                | `name`: `@store-clean/*` contra `@store-antipatterns/*` |
| `*/rsbuild.config.ts`           | `PORT`: 300x contra 310x, y el `title` de la pagina     |
| `*/module-federation.config.ts` | el puerto dentro de las URL de los remotos              |
| `ground-truth.json`             | `fixture` y la lista `antiPatterns`                     |
| `README.md`                     | describe cada tienda                                    |

### Anti-patron 1: `cyclic-dependency` (`catalog` y `cart`)

| Archivo                                   | Diferencia                                                                              |
| ----------------------------------------- | --------------------------------------------------------------------------------------- |
| `catalog/module-federation.config.ts`     | se agrega el remoto `cart`                                                              |
| `catalog/src/components/product-list.tsx` | se agrega `lazy(async () => import('cart/MiniCart'))` y un `aside` que lo renderiza     |
| `catalog/src/remotes.d.ts`                | se agregan los tipos de `cart/MiniCart`                                                 |
| `cart/module-federation.config.ts`        | se agrega el remoto `catalog`                                                           |
| `cart/src/components/cart-page.tsx`       | se agrega `lazy(async () => import('catalog/ProductCard'))` y una seccion de sugerencia |
| `cart/src/remotes.d.ts`                   | se agregan los tipos de `catalog/ProductCard`                                           |

### Anti-patron 2: `hub-like-dependency` (`account`)

| Archivo                                   | Diferencia                                                                                         |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `account/module-federation.config.ts`     | se agregan los remotos `catalog` y `cart`                                                          |
| `account/src/components/account-page.tsx` | se agregan los dos fragmentos remotos, con lo que la pantalla integra `catalog`, `cart` y `common` |
| `account/src/remotes.d.ts`                | se agregan los tipos de los dos modulos remotos                                                    |

### Anti-patron 3: `no-versioning` (`cart`)

| Archivo                               | Diferencia                                     |
| ------------------------------------- | ---------------------------------------------- |
| `cart/package.json`                   | se quita el campo `version`                    |
| `cart/rsbuild.config.ts`              | `BASE_PATH` pasa de `/cart/1.0.0` a `/cart`    |
| `shell/module-federation.config.ts`   | la URL de `cart` pierde el segmento de version |
| `catalog/module-federation.config.ts` | igual (remoto que agrega el anti-patron 1)     |
| `account/module-federation.config.ts` | igual (remoto que agrega el anti-patron 2)     |

Los archivos restantes son identicos entre las dos tiendas: componentes de `common`, datos
estaticos, estilos, `cart-state.ts`, `product-added-event.ts`, los `tsconfig.json`, las entradas
y el enrutamiento del `shell`.

## Decisiones tomadas

- **La raiz de cada microfrontend redirige a su ruta versionada.** El contrato (seccion 2.4) pide
  servir los archivos bajo `/<nombre>/<version>/`, y el criterio de T2 pide poder navegar en
  `http://localhost:3000`. Con `server.base` de Rsbuild las dos cosas se cumplen a la vez: la raiz
  responde 302 hacia `/shell/1.0.0/`. No hizo falta ningun middleware propio.
- **Una frontera asincrona en cada entrada.** `src/index.ts` solo hace
  `void import('./bootstrap')`. Con el `import` estatico, Module Federation no puede negociar el
  `react` compartido antes de evaluar un modulo remoto y el runtime falla con `RUNTIME-006`. El
  `catch` del `import` escribe el error en la pagina, porque un fallo de federacion dejaba una
  pagina en blanco sin ningun mensaje.
- **Los bordes del ciclo se consumen con `React.lazy`.** Ver "Desviaciones del contrato".
- **`dts: false` en las configuraciones de Module Federation.** Los tipos de los modulos remotos
  se escriben a mano en `src/remotes.d.ts`, asi que los archivos de tipos generados son
  redundantes; descargarlos entre remotos hace lentos los servidores de desarrollo y falla cuando
  el grafo de remotos tiene un ciclo. Es un valor literal, asi que no afecta la seccion 2.3.
- **Los tipos de los modulos remotos se escriben a mano.** Cada microfrontend declara en
  `src/remotes.d.ts` lo que consume. Es lo que permite `strict` y `strictTypeChecked` sobre codigo
  que importa modulos que solo existen en otro servidor.
- **Los estilos viven junto al componente.** Asi un modulo expuesto llega al host con su CSS. Los
  colores se leen con valor por omision (`var(--mfe-accent, #2f6f4f)`) para que un fragmento se
  vea bien dentro del host y en su vista aislada.
- **Los datos estaticos no se comparten entre tiendas.** El contrato lo permite, pero duplicar
  `products.ts` y `user.ts` mantiene cada tienda autocontenida y evita que el analizador vea
  importaciones entre carpetas de tiendas distintas.
- **El nombre del evento se declara dos veces, a proposito.** `catalog` y `cart` definen
  `store:product-added` cada uno por su lado. Importarlo de uno al otro los volveria a acoplar,
  que es justo lo que el canal de eventos evita. Los dos archivos llevan un comentario que lo
  explica.
- **`declaration: false` en los `tsconfig.json` de los fixtures.** Con `declaration: true` heredado
  de `tsconfig.base.json`, TypeScript exige una anotacion de tipo en
  `export default createModuleFederationConfig({...})` (TS2883), lo que contradiria la forma que
  pide la seccion 2.3. Los fixtures son aplicaciones, no librerias: no necesitan declaraciones.
- **`jsdoc/require-param` con `checkDestructured: false`.** Un objeto de props queda documentado
  por el TSDoc de su propia interfaz, campo por campo; pedir una linea `@param` por cada campo
  desestructurado solo agrega ruido. Va en un commit aparte.
- **Enrutamiento con el hash, sin libreria.** `shell` usa `#/catalog`, `#/cart` y `#/account` con
  un hook propio de 20 lineas. El foco de la PoC es la arquitectura, no el enrutamiento.
- **`reuseExistingServer: true` en Playwright.** Permite correr la suite contra tiendas ya
  levantadas con `pnpm dev:*`, que es mucho mas rapido al iterar.

## Desviaciones del contrato

Una, en la forma de consumir dos modulos remotos de `store-antipatterns`.

Los dos bordes del ciclo (`catalog` -> `cart/MiniCart` y `cart` -> `catalog/ProductCard`) y los
dos fragmentos remotos de `account` se consumen con `React.lazy(async () => import(...))` en lugar
de un `import` estatico. Con los `import` estaticos, el runtime de Module Federation inicializa
los remotos del ciclo mientras un remoto todavia se esta evaluando, la promesa nunca se resuelve y
la tienda no renderiza nada: ni error en consola ni peticion pendiente, solo una pagina en blanco.

No la considero una desviacion real del contrato: la seccion 2.6 admite explicitamente el consumo
dinamico (`const CartPage = lazy(() => import('cart/CartPage'))`). La dependencia entre
microfrontends, que es el anti-patron, sigue ahi y sigue siendo visible para el analisis estatico,
porque `import('cart/MiniCart')` es una importacion de modulo remoto igual que la estatica. **Lo
registro aqui porque T3 debe detectar importaciones dinamicas, no solo estaticas**, o el
`cyclic-dependency` de esta tienda no aparecera.

## Versiones instaladas

Fijadas de forma exacta en cada uno de los 10 microfrontends.

| Librería                            | Versión |
| ----------------------------------- | ------- |
| `react`                             | 19.3.1  |
| `react-dom`                         | 19.3.1  |
| `@rsbuild/core`                     | 2.3.5   |
| `@rsbuild/plugin-react`             | 2.1.1   |
| `@module-federation/rsbuild-plugin` | 2.9.4   |
| `@types/react`                      | 19.3.3  |
| `@types/react-dom`                  | 19.3.0  |
| `typescript`                        | 6.0.3   |

Nuevas dependencias de la raiz:

| Librería           | Versión |
| ------------------ | ------- |
| `@playwright/test` | 1.65.1  |
| `concurrently`     | 10.0.7  |

El `requiredVersion` de `react` y `react-dom` en las configuraciones de Module Federation es
`19.3.1`, no el `19.2.0` del ejemplo del contrato, para que coincida con la version instalada. El
ejemplo de la seccion 2.3 es ilustrativo.

## Resultado de las verificaciones

`pnpm lint`

```text
$ eslint .
(sin salida: 0 errores, 0 advertencias)
```

`pnpm typecheck`

```text
Scope: 10 of 11 workspace projects
fixtures/store-clean/{shell,catalog,cart,account,common} typecheck: Done
fixtures/store-antipatterns/{shell,catalog,cart,account,common} typecheck: Done
```

`pnpm test`

```text
$ vitest run --passWithNoTests
No test files found, exiting with code 0
```

`pnpm format:check`

```text
All matched files use Prettier code style!
```

Comprobaciones manuales sobre las tiendas levantadas:

```text
http://localhost:3000/                                 302 -> /shell/1.0.0/
http://localhost:3000/shell/1.0.0/                     200
http://localhost:3002/cart/1.0.0/mf-manifest.json      200
http://localhost:3102/cart/mf-manifest.json            200   (cart sin version, a proposito)
http://localhost:3101/catalog/1.0.0/mf-manifest.json   200
```

Render real del `shell` de cada tienda, leido desde un navegador sin interfaz: el encabezado
aparece con la navegacion y con `cart/MiniCart`, que es un fragmento remoto compuesto por el host.

```text
<header class="shell-header"><h1 ...>Tienda store-clean</h1><nav ...>Catalogo Carrito Mi cuenta</nav>
<span class="cart-mini" data-testid="mini-cart">... <span data-testid="mini-cart-count">0</span> ...</span></header>
```

`pnpm test:e2e`: **sin verificar.** Ver la seccion siguiente.

## Pendientes o riesgos

- **`pnpm test:e2e` no quedo verificado en esta sesion.** Es el unico criterio de aceptacion sin
  cumplir y hay que ejecutarlo antes de integrar. Historial de las ejecuciones:
  1. Primera: las 4 pruebas de `store-clean` pasaron y las 4 de `store-antipatterns` fallaron, por
     el bloqueo de federacion descrito en "Desviaciones del contrato".
  2. Tras pasar los bordes del ciclo a `React.lazy`, `store-antipatterns` renderiza y las cinco
     paginas de la tienda responden, comprobado con un navegador.
  3. La ultima ejecucion, ya con el calentamiento, **la detuvo el sistema por falta de memoria**
     (quedaban 2,2 GB de 15,3 GB). No es un fallo del codigo: diez servidores de Rsbuild a la vez
     consumen demasiado en esta maquina. Siguiendo el aviso del sistema no la volvi a lanzar.
     Para ejecutarla: cerrar aplicaciones pesadas y correr `pnpm test:e2e` desde la raiz. Si vuelve a
     faltar memoria, una alternativa es dividir la suite por tienda, con la mitad de los servidores en
     cada corrida.
- **El primer render de cada tienda es lento.** Un servidor de Rsbuild responde el manifiesto de
  Module Federation antes de haber producido todos los fragmentos, asi que Playwright lo considera
  listo cuando una primera visita todavia puede tardar minutos con diez servidores arrancando.
  Para eso esta `tests/e2e/global-setup.ts`, que carga las dos tiendas una vez antes de la suite.
  Probe tambien `dev.lazyCompilation: false` para compilar todo al arrancar, pero con diez
  servidores agota la memoria de la maquina, asi que lo revertí.
- **T3 debe reconocer `import()` dinamico.** Si el analizador solo mira importaciones estaticas, no
  vera el ciclo de `store-antipatterns` ni los fragmentos de `account`, y la evaluacion de T4
  reportaria tres omisiones. Es la consecuencia directa de la desviacion registrada arriba.
- **Es facil romper la simetria entre las tiendas.** Las dos se generaron a partir de las mismas
  plantillas; al editar una a mano conviene revisar
  `diff -r --exclude=node_modules --exclude=README.md fixtures/store-clean fixtures/store-antipatterns`
  y comprobar que toda diferencia siga correspondiendo a la identidad de la tienda o a uno de los
  tres anti-patrones.
- **El bloqueo de federacion con `import` estatico puede reaparecer.** Si en T3 o despues alguien
  convierte un `lazy(async () => import('...'))` de `store-antipatterns` en un `import` estatico,
  la tienda volvera a quedar en blanco sin ningun mensaje de error en consola.
