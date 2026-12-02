# Contrato técnico de la prueba de concepto

Este documento es la **fuente de verdad** de la PoC. Define la estructura del repositorio, el formato de los proyectos de ejemplo, las reglas de detección y los formatos de salida. Todas las tareas lo siguen.

---

## 1. Estructura del repositorio

```
mfe-smells-poc/
├── CLAUDE.md
├── README.md
├── LICENSE                         MIT, Copyright (c) 2026 Juan Diego Gómez Garcés
├── package.json                    raíz del workspace de pnpm
├── pnpm-workspace.yaml
├── .nvmrc  .editorconfig  .gitattributes  .gitignore  .prettierrc
├── eslint.config.js
├── commitlint.config.js
├── .husky/                         hook commit-msg
├── .github/
│   ├── workflows/ci.yml            lint + typecheck + test en cada push y PR
│   └── pull_request_template.md
├── docs/
│   ├── contract.md                 este archivo
│   ├── tasks/                      una especificación por tarea
│   ├── reports/                    un reporte por tarea
│   └── results/                    resultados de la evaluación (tarea T4)
├── packages/
│   └── analyzer/                   herramienta mfe-smells (CLI + librería)
├── fixtures/
│   ├── store-clean/                tienda sin anti-patrones
│   └── store-antipatterns/         tienda con anti-patrones intencionales
└── evaluation/                     script de mini-evaluación
```

---

## 2. Proyectos de ejemplo (`fixtures/`)

### 2.1 Dominio

Una tienda en línea mínima con **5 microfrontends**:

| Microfrontend | Rol                                                        | Expone                           |
| ------------- | ---------------------------------------------------------- | -------------------------------- |
| `shell`       | **Host**: monta los demás según la ruta. No expone módulos | (nada)                           |
| `catalog`     | Lista y tarjeta de productos                               | `./ProductList`, `./ProductCard` |
| `cart`        | Carrito y mini carrito del encabezado                      | `./CartPage`, `./MiniCart`       |
| `account`     | Perfil del usuario                                         | `./AccountPage`                  |
| `common`      | Componentes visuales compartidos                           | `./Button`, `./PriceTag`         |

Los datos de productos y usuario son estáticos (archivos locales). No hay backend.

### 2.2 Stack

React + Rsbuild + Module Federation 2.0 (`@module-federation/rsbuild-plugin`), en sus últimas versiones estables.

### 2.3 Formato obligatorio de cada microfrontend

Cada microfrontend vive en `fixtures/<tienda>/<nombre>/` y tiene:

- `package.json` con `name` igual a `@<tienda>/<nombre>` (por ejemplo `@store-clean/catalog`) y un campo `version` en semver;
- `rsbuild.config.ts`, que importa la configuración de Module Federation;
- `module-federation.config.ts`, que **exporta por defecto** `createModuleFederationConfig({...})`.

La configuración de Module Federation **debe escribirse con valores literales**: sin variables calculadas, sin funciones y sin leer variables de entorno. Así el analizador puede leerla sin ejecutarla. Ejemplo:

```ts
import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'catalog',
  exposes: {
    './ProductList': './src/components/product-list.tsx',
  },
  remotes: {
    common: 'common@http://localhost:3004/common/1.0.0/mf-manifest.json',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.2.0' },
  },
});
```

### 2.4 Convención de versionado de microfrontends

- Un microfrontend está **versionado** si su `package.json` tiene una `version` semver válida distinta de `0.0.0`, **y** todos sus consumidores lo referencian con una URL que incluye esa versión como segmento de ruta, con el formato `<nombre>@http://localhost:<puerto>/<nombre>/<version>/mf-manifest.json`.
- Cada microfrontend sirve sus archivos bajo esa ruta versionada (configurar `server.base` y `output.assetPrefix` de Rsbuild, o lo equivalente).

### 2.5 Puertos

| Microfrontend | `store-clean` | `store-antipatterns` |
| ------------- | ------------- | -------------------- |
| shell         | 3000          | 3100                 |
| catalog       | 3001          | 3101                 |
| cart          | 3002          | 3102                 |
| account       | 3003          | 3103                 |
| common        | 3004          | 3104                 |

### 2.6 Consumo de módulos remotos en el código

Los módulos remotos se importan con el especificador `<remoto>/<modulo-expuesto>`, de forma estática o dinámica:

```ts
import ProductCard from 'catalog/ProductCard';
const CartPage = lazy(() => import('cart/CartPage'));
```

### 2.7 Diseño de cada tienda

**`store-clean`: sin anti-patrones.**

- `shell` monta `catalog`, `cart` y `account` por ruta, y `cart/MiniCart` en el encabezado.
- `catalog`, `cart` y `account` solo consumen módulos de `common`.
- La comunicación entre `catalog` y `cart` ("producto agregado") se hace con **eventos del navegador** (`CustomEvent`), sin importarse entre sí.
- Ninguna pantalla que no sea del host integra fragmentos de más de 2 microfrontends distintos.
- Todos los microfrontends están versionados según la sección 2.4.

**`store-antipatterns`: la misma tienda con exactamente tres anti-patrones intencionales.**

| Anti-patrón           | Cómo se introduce                                                                                                       |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `cyclic-dependency`   | `catalog` importa `cart/MiniCart` **y** `cart` importa `catalog/ProductCard`                                            |
| `hub-like-dependency` | La pantalla `account/AccountPage` integra fragmentos de `catalog`, `cart` y `common` (3 microfrontends distintos)       |
| `no-versioning`       | `cart` no está versionado: su `package.json` no tiene `version` y sus consumidores lo referencian sin versión en la URL |

Fuera de estos tres casos, la tienda debe ser igual a `store-clean`. Cada punto de introducción lleva el comentario `// INTENTIONAL ANTI-PATTERN: <tipo> (see ground-truth.json)`.

### 2.8 Respuestas correctas (`ground-truth.json`)

Cada tienda tiene un `ground-truth.json` en su raíz con este formato:

```json
{
  "fixture": "store-antipatterns",
  "antiPatterns": [
    { "type": "cyclic-dependency", "microfrontends": ["cart", "catalog"] },
    { "type": "hub-like-dependency", "microfrontends": ["account"] },
    { "type": "no-versioning", "microfrontends": ["cart"] }
  ]
}
```

- Para `store-clean`, `antiPatterns` es un arreglo vacío.
- `microfrontends` siempre va **ordenado alfabéticamente**.

---

## 3. Analizador (`packages/analyzer`)

### 3.1 Uso

```
mfe-smells analyze <ruta-a-la-tienda> [--out <carpeta>] [--hub-threshold <n>]
```

- Descubre los microfrontends buscando `module-federation.config.ts` en las subcarpetas directas de la ruta.
- **Nunca ejecuta ni importa** el código analizado. Lo lee como árbol sintáctico con `ts-morph`.
- Escribe en `--out` (por defecto `./mfe-smells-report`) los archivos `report.json`, `report.md` y `graph.mmd`.
- Código de salida: `0` si no hay hallazgos, `1` si hay hallazgos y `2` si hay un error de análisis.

### 3.2 Modelo extraído

Por cada microfrontend:

- `name`: tomado de `module-federation.config.ts`;
- `version`: tomado de `package.json` (o `null`);
- `isHost`: verdadero si no expone módulos;
- `exposes`, `remotes` (nombre y URL) y `shared` (nombre, `requiredVersion` o `null`, `singleton`);
- `remoteImports`: lista de importaciones de módulos remotos encontradas en `src/`, cada una con remoto, módulo, archivo y línea.

### 3.3 Grafo de dependencias

- Nodos: los microfrontends.
- Hay una arista `A -> B` si **el código** de A importa al menos un módulo de B. El peso de la arista es la lista de módulos importados.
- Un remoto declarado en la configuración pero no usado en el código se reporta como advertencia informativa, no como anti-patrón.
- Una importación de un remoto no declarado se reporta como advertencia de configuración.

### 3.4 Reglas de detección

Las definiciones de los anti-patrones vienen del catálogo de Silva, Rodrigues y Conte (2025), ICSE 2025: https://github.com/nabsonp/micro-frontends-anti-patterns

| Tipo                  | Definición del catálogo (resumida)                                                                                   | Regla estática                                                                                                                                                                                        | Unidad del hallazgo                                                                  |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `cyclic-dependency`   | Dos o más microfrontends dependen entre sí, directa o indirectamente                                                 | Componentes fuertemente conexos del grafo con más de un nodo (algoritmo de Tarjan)                                                                                                                    | Un hallazgo por componente; `microfrontends` = sus miembros ordenados                |
| `hub-like-dependency` | Una pantalla de un microfrontend integra fragmentos de varios otros y se vuelve un punto central de interdependencia | Un archivo de un microfrontend **que no es host** importa módulos de **al menos `hubThreshold` microfrontends distintos** (por defecto 3). El host se excluye porque componer por rutas es su función | Un hallazgo por microfrontend; la evidencia lista los archivos que superan el umbral |
| `no-versioning`       | Los microfrontends no están versionados                                                                              | La `version` del `package.json` falta, no es semver o es `0.0.0`, **o** algún consumidor lo referencia con una URL que no contiene su versión (sección 2.4)                                           | Un hallazgo por microfrontend no versionado; la evidencia lista las causas           |

El umbral `hubThreshold = 3` es **provisional**. Se documenta como parámetro y como limitación, porque el catálogo no define un valor numérico.

### 3.5 Formato de `report.json`

```json
{
  "tool": "mfe-smells",
  "toolVersion": "0.1.0",
  "analyzedPath": "fixtures/store-antipatterns",
  "analyzedAt": "2026-11-29T00:00:00.000Z",
  "durationMs": 120,
  "parameters": { "hubThreshold": 3 },
  "microfrontends": [
    {
      "name": "catalog",
      "version": "1.0.0",
      "isHost": false,
      "exposes": [],
      "remotes": [],
      "shared": [],
      "remoteImports": []
    }
  ],
  "edges": [{ "from": "catalog", "to": "cart", "modules": ["MiniCart"] }],
  "findings": [
    {
      "type": "cyclic-dependency",
      "microfrontends": ["cart", "catalog"],
      "message": "Texto legible para personas, en inglés",
      "evidence": [
        {
          "file": "catalog/src/components/header.tsx",
          "line": 3,
          "detail": "imports cart/MiniCart"
        }
      ]
    }
  ],
  "warnings": []
}
```

Las rutas de `evidence` son relativas a `analyzedPath` y usan `/` como separador, también en Windows.

### 3.6 `report.md` y `graph.mmd`

- `report.md`: resumen legible con las tablas de microfrontends, aristas, hallazgos y advertencias.
- `graph.mmd`: grafo en Mermaid (`flowchart LR`). Las aristas que forman parte de un ciclo y los nodos con hallazgos se resaltan con `classDef`.

---

## 4. Evaluación (`evaluation/`)

- Ejecuta el analizador sobre las dos tiendas y compara `findings` con `ground-truth.json`.
- **Coincidencia:** un hallazgo es acierto (VP) si existe en las respuestas correctas una entrada con el mismo `type` y la misma lista `microfrontends`. Los hallazgos sin pareja son falsas alarmas (FP). Las entradas de las respuestas correctas sin pareja son omisiones (FN).
- Métricas por tienda y en total: VP, FP, FN, precisión = VP/(VP+FP) y exhaustividad = VP/(VP+FN). Si el denominador es 0, se reporta `N/A`, nunca 0 ni 100. También el tiempo de análisis.
- Salidas en `docs/results/`: `evaluation.json`, `evaluation.md` y una copia de los reportes y grafos de cada tienda.
- Comando: `pnpm evaluate`.

---

## 5. Comandos de la raíz

| Comando                                        | Qué hace                                                                   |
| ---------------------------------------------- | -------------------------------------------------------------------------- |
| `pnpm install`                                 | Instala todo el workspace                                                  |
| `pnpm lint`                                    | ESLint en todo el repositorio                                              |
| `pnpm typecheck`                               | `tsc --noEmit` en todos los paquetes                                       |
| `pnpm test`                                    | Pruebas unitarias (Vitest)                                                 |
| `pnpm analyze <ruta>`                          | Ejecuta el analizador                                                      |
| `pnpm evaluate`                                | Ejecuta la mini-evaluación                                                 |
| `pnpm dev:clean` / `pnpm dev:antipatterns`     | Levanta los 5 microfrontends de cada tienda                                |
| `pnpm build:clean` / `pnpm build:antipatterns` | Compila los 5 microfrontends de cada tienda                                |
| `pnpm start:clean` / `pnpm start:antipatterns` | Compila cada tienda y sirve sus 5 microfrontends compilados hasta `Ctrl+C` |
| `pnpm test:e2e`                                | Playwright: comprueba que ambas tiendas cargan                             |
