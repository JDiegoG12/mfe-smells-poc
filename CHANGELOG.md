# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog 1.1.0](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto
usa [Versionado Semántico](https://semver.org/lang/es/). Las entradas se generan a partir de los
[Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/) del historial: `feat` va en
"Agregado", `fix` en "Corregido" y `build`, `ci`, `test`, `docs` y `chore` en "Cambiado" o
"Agregado", según su efecto. Entre paréntesis, el hash corto del commit.

## [Sin publicar]

## [0.2.0] - 2026-12-01

Comandos para levantar las tiendas compiladas, pensados para demostraciones en vivo. El analizador
no cambia: sigue en la versión 0.1.0.

### Agregado

- Scripts `start:clean` y `start:antipatterns`, que compilan una tienda y sirven sus 5
  microfrontends ya compilados hasta que se detienen con `Ctrl+C`; pensados para demostraciones
  en vivo (f12455d).
- Scripts `build:clean` y `build:antipatterns`, que compilan una tienda y ahora reutilizan
  `test:e2e:clean`, `test:e2e:antipatterns` y los nuevos `start:*` (74bb7c1).
- Sección del README "Levantar las tiendas compiladas (recomendado para demostraciones)" (3303bf0),
  con una nota para liberar un puerto que quedó ocupado (22bc381, ef2c248).
- Especificación de la tarea T6 (628a440) y su reporte (6c9049c, 2da830d).

### Cambiado

- La comparación de memoria entre `start:*` y `dev:*` del README se basa solo en lo medido
  (83080d7).
- La tabla de comandos de la raíz del contrato incluye `build:*` y `start:*` (38106fb).

## [0.1.0] - 2026-11-30

Primera versión de la prueba de concepto: analizador, tiendas de ejemplo, evaluación y
documentación.

### Agregado

#### Analizador (`packages/analyzer`)

- Paquete del analizador con ts-morph (a0dc1c5).
- Lectura del modelo de cada microfrontend sin ejecutar su código (d00b2d9).
- Grafo de dependencias entre microfrontends con componentes de Tarjan (0c23965).
- Detección de microfrontends con dependencias cíclicas, tipo hub y sin versionar (d788d08).
- Reportes en JSON, Markdown y Mermaid (d715d71).
- Línea de comandos `mfe-smells` (4b69478).
- Pruebas con mini tiendas y umbral de cobertura del 80 % (0d06ca2).

#### Tiendas de ejemplo (`fixtures`)

- Tienda `store-clean`, sin anti-patrones (cf97d28).
- Tienda `store-antipatterns`, con tres anti-patrones intencionales (62f5276).
- Scripts `dev:clean` y `dev:antipatterns` (4361ad4).
- Pruebas de navegador con Playwright que comprueban que ambas tiendas cargan (be5ae60).

#### Evaluación (`evaluation`)

- Paquete de evaluación (91304e0).
- Comparación de los hallazgos del analizador con `ground-truth.json` (0ae27e7).
- Pruebas de las métricas, incluidos los denominadores en cero (1704832).
- Resultados de la evaluación de ambas tiendas en `docs/results/` (2e1cc9e).

#### Repositorio

- Archivos base de editor, git y Prettier (96cb10c).
- Workspace de pnpm y configuración base de TypeScript (98279d1).
- Configuración plana de ESLint con los estándares de código (805a8fa).
- Vitest a nivel de workspace (bb09712).
- Conventional Commits validados con commitlint y husky (6fe5ffd).
- Integración continua con lint, typecheck y pruebas en cada push y pull request (b8ea03d).
- README, licencia MIT y plantilla de pull request (8ee9c4f).
- README final, este CHANGELOG y reporte de la tarea T5.

#### Documentación

- Reportes de las tareas T1 (8cbb525), T2 (f363903), T3 (13807ef) y T4 (46b2d9b).
- Salida del analizador sobre las dos tiendas de T2 (a62388e).

### Cambiado

- TSDoc obligatorio también en funciones internas y flechas con nombre (7e857a3).
- `console` prohibido fuera de la línea de comandos y del script de evaluación (1fce364).
- La regla de prefijos de booleanos se mantiene en el bloque de `fixtures/` (a13d5f9).
- TSDoc no exige una línea por cada prop desestructurada (a35293c).
- `eslint-plugin-jsdoc` fijado en una versión que cumple la política de antigüedad de pnpm (98ef8fc).
- La integración continua comprueba el formato antes del lint (2d252d5).
- Las pruebas de navegador calientan las tiendas antes de la suite (4aecf0c) y luego pasan a
  correr sobre las tiendas compiladas, una tienda a la vez, sin calentamiento (1bf59c4).
- Formato de Prettier aplicado a los documentos de especificación (55cfe1c).
- `CLAUDE.md` admite anti-patrones como datos de prueba del analizador (a337dee).
- Ajustes posteriores a la revisión registrados en los reportes de T1 (3d84d33) y T2 (6f29328).
- La configuración local del asistente queda fuera de git y de Prettier (665e363).

### Corregido

- Preset plano de react-hooks en el bloque de `fixtures/` de ESLint (a0aba89).
- Los fragmentos remotos del ciclo se cargan de forma diferida, porque con `import` estático la
  tienda quedaba en blanco (04e6f11).
- Estrategia de compartición `loaded-first` en todas las tiendas, porque con `version-first` la
  tienda compilada con el ciclo quedaba en blanco sin errores (417900b).
- Marca `INTENTIONAL ANTI-PATTERN` en cada punto donde `cart` pierde su versión (e207e9d).

[Sin publicar]: https://github.com/JDiegoG12/mfe-smells-poc/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/JDiegoG12/mfe-smells-poc/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/JDiegoG12/mfe-smells-poc/releases/tag/v0.1.0
