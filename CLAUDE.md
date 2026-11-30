# CLAUDE.md: reglas del proyecto `mfe-smells-poc`

Este archivo define cómo se trabaja en este repositorio. Léelo completo antes de cada tarea y cúmplelo siempre.

## 1. Contexto

Prueba de concepto académica (Universidad del Cauca, curso Arquitectura de Microservicios) de Juan Diego Gómez Garcés. Su objetivo es demostrar que es **factible detectar automáticamente anti-patrones estructurales en arquitecturas de microfrontends basadas en Module Federation, mediante análisis estático** (sin ejecutar el sistema analizado).

- La especificación técnica completa está en `docs/contract.md`. **Es la fuente de verdad.** Si algo de una tarea contradice el contrato, detente y repórtalo.
- Las tareas están en `docs/tasks/`. Se ejecutan **una a la vez**, solo la que el usuario indique.
- Roles: Juan Diego es el dueño del repositorio. Otro agente actúa como orquestador y revisa tu trabajo leyendo los archivos y los reportes. Tú construyes.

## 2. Entorno (versiones del equipo de Juan Diego)

| Herramienta       | Versión                                  |
| ----------------- | ---------------------------------------- |
| Node.js           | 24.20.0                                  |
| npm               | 11.19.0                                  |
| pnpm              | 12.3.4 (gestor de paquetes del proyecto) |
| git               | 2.54.0                                   |
| GitHub CLI (`gh`) | 2.103.2                                  |
| Sistema operativo | Windows (PowerShell)                     |

Reglas sobre versiones:

- Declara `"packageManager": "pnpm@12.3.4"` y `"engines": { "node": ">=24.20.0" }` en el `package.json` raíz, y crea `.nvmrc` con `24.20.0`.
- Para las librerías, usa la **última versión estable disponible al momento de instalar**, fijada de forma exacta (sin `^` ni `~`). Registra en el reporte de la tarea las versiones instaladas.
- Usa `pnpm` siempre. Nunca uses `npm install` ni `yarn`.
- Los scripts deben funcionar en Windows. Si un script necesita compatibilidad entre sistemas, usa herramientas multiplataforma; no uses comandos exclusivos de bash.

## 3. Estándares de código (obligatorios)

### Lenguaje y estilo

- TypeScript en modo `strict`. Prohibido `any`; usa `unknown` y estrechamiento de tipos.
- **Identificadores, comentarios y mensajes de commit en inglés.** La documentación para personas (`README.md`, `docs/`) va en español.
- Formato con Prettier y análisis con ESLint (configuración _flat_, `typescript-eslint` en modo `strictTypeChecked`). El código debe pasar `pnpm lint` sin errores ni advertencias.

### Nombrado

| Elemento                                      | Convención                    | Ejemplo                          |
| --------------------------------------------- | ----------------------------- | -------------------------------- |
| Variables y funciones                         | camelCase                     | `buildDependencyGraph`           |
| Tipos, interfaces, clases y componentes React | PascalCase                    | `DependencyGraph`, `ProductList` |
| Constantes globales                           | UPPER_SNAKE_CASE              | `DEFAULT_HUB_THRESHOLD`          |
| Archivos y carpetas                           | kebab-case                    | `dependency-graph.ts`            |
| Booleanos                                     | prefijo `is`, `has`, `should` | `isHost`                         |

Nombres descriptivos. Nada de abreviaturas crípticas (`g`, `tmp`, `data2`).

### Tamaño y complejidad (reglas ESLint obligatorias)

| Regla                    | Límite                                                 |
| ------------------------ | ------------------------------------------------------ |
| `max-lines-per-function` | 40 líneas (sin contar líneas en blanco ni comentarios) |
| `complexity`             | 10                                                     |
| `max-depth`              | 3                                                      |
| `max-params`             | 4 (si se necesitan más, usa un objeto de opciones)     |
| `max-lines` por archivo  | 300                                                    |

Si una función crece, divídela en funciones con una sola responsabilidad.

### Comentarios

- **Toda función, método o componente exportado lleva un comentario TSDoc** (`/** ... */`) con su propósito, `@param` para cada parámetro y `@returns`. Las funciones internas no triviales también lo llevan. Hazlo obligatorio con `eslint-plugin-jsdoc`.
- Los comentarios explican **por qué**, no repiten lo que el código ya dice.
- **Prohibidos los emojis** en código, comentarios, commits, nombres de ramas, PR y documentación.

### Pruebas

- Vitest para pruebas unitarias. Cobertura mínima del paquete `analyzer`: **80 % de líneas y ramas**.
- Playwright solo para comprobar que los proyectos de ejemplo cargan en el navegador.

### Anti-patrones intencionales

El proyecto `fixtures/store-antipatterns` contiene **anti-patrones de arquitectura puestos a propósito**. Son errores de **diseño entre microfrontends**, no de calidad de código: ese código también debe cumplir todos los estándares. Cada punto donde se introduce un anti-patrón se marca con un comentario de una línea:

```ts
// INTENTIONAL ANTI-PATTERN: cyclic-dependency (see ground-truth.json)
```

Fuera de esa carpeta no debe existir ningún anti-patrón, con una excepción: las mini tiendas de `packages/analyzer/test/projects/`. Son datos de prueba del analizador, que no puede probarse sin ejemplos de cada anti-patrón (ciclos, hubs, microfrontends sin versionar o configuraciones no literales). No forman parte de ninguna tienda, no se ejecutan y quedan fuera de ESLint porque algunas son inválidas a propósito.

## 4. Git y GitHub

- Repositorio: `https://github.com/JDiegoG12/mfe-smells-poc` (público). Rama principal: `main`.
- **Conventional Commits** obligatorio, validado con `commitlint` y `husky`:
  - Formato: `tipo(alcance): descripción en imperativo y en minúscula`.
  - Tipos: `feat`, `fix`, `docs`, `test`, `refactor`, `build`, `ci`, `chore`.
  - Alcances: `repo`, `analyzer`, `fixtures`, `evaluation`, `docs`, `ci`.
  - Ejemplo: `feat(analyzer): detect cyclic dependencies between micro frontends`.
- Commits pequeños y atómicos: un cambio lógico por commit.
- **Una rama por tarea** (`feat/t3-analyzer`, por ejemplo). Nunca hagas commit directo en `main` después de la tarea T1.
- Al terminar una tarea, abre un Pull Request con `gh pr create` usando la plantilla del repositorio. **No hagas merge**: Juan Diego lo hace después de la revisión.
- Nunca subas secretos, `node_modules`, `dist` ni archivos generados de cobertura.

## 5. Definición de terminado (para cada tarea)

Una tarea está terminada solo cuando:

1. Cumple todos los criterios de aceptación de su archivo en `docs/tasks/`.
2. `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan sin errores en la raíz.
3. Existe `docs/reports/<id-tarea>-report.md`, siguiendo la plantilla de la sección 6.
4. La rama está subida y el PR está abierto.

Luego **detente** y avísale a Juan Diego. No empieces la siguiente tarea por tu cuenta.

## 6. Plantilla del reporte de tarea

```markdown
# Reporte <ID>: <título>

## Resumen

Qué se hizo, en 3 a 5 líneas.

## Criterios de aceptación

| Criterio | Estado | Evidencia (archivo o comando) |

## Decisiones tomadas

Decisiones no especificadas en el contrato y su justificación.

## Desviaciones del contrato

"Ninguna" o la lista con su motivo.

## Versiones instaladas

Librerías nuevas con su versión exacta.

## Resultado de las verificaciones

Salida resumida de pnpm lint, pnpm typecheck y pnpm test (y cobertura si aplica).

## Pendientes o riesgos
```

## 7. Ante dudas

Si una instrucción es ambigua, contradictoria o imposible con las versiones instaladas, **no improvises**. Detente, explica el problema y propone opciones.
