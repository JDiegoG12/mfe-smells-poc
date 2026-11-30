# T2: Proyectos de ejemplo (fixtures)

**Rama:** `feat/t2-fixtures`
**Depende de:** T1 integrada en `main`.
**Lee antes:** `CLAUDE.md` y `docs/contract.md`, en especial la sección 2.

## Objetivo

Construir las dos tiendas, `store-clean` y `store-antipatterns`, como aplicaciones reales de Module Federation 2.0 que cargan en el navegador, con sus archivos `ground-truth.json`.

## Alcance

1. `fixtures/store-clean/` con los 5 microfrontends (`shell`, `catalog`, `cart`, `account` y `common`), siguiendo exactamente las secciones 2.1 a 2.7 del contrato:
   - configuración de Module Federation con **valores literales**;
   - URLs de remotos **versionadas** (sección 2.4) y archivos servidos bajo esa ruta;
   - comunicación `catalog` -> `cart` mediante `CustomEvent` del navegador;
   - estilos mínimos y sobrios: la tienda debe verse ordenada, pero el foco es la arquitectura.
2. `fixtures/store-antipatterns/`: la misma tienda con **exactamente** los tres anti-patrones de la sección 2.7, cada uno marcado con el comentario `INTENTIONAL ANTI-PATTERN`. Para no duplicar código innecesario, puedes compartir datos estáticos entre ambas tiendas, siempre que la configuración y los imports de cada una sean independientes y literales.
3. Un `ground-truth.json` en cada tienda (sección 2.8).
4. Scripts en la raíz: `dev:clean` y `dev:antipatterns`, que levantan los 5 microfrontends de cada tienda en paralelo con una herramienta multiplataforma.
5. **Playwright** (`pnpm test:e2e`): para cada tienda, abre el shell, navega a catálogo, carrito y cuenta, verifica que cada pantalla muestra su contenido y que el mini carrito del encabezado aparece. Las pruebas deben levantar y apagar los servidores solas (`webServer` de Playwright).
6. Un `README.md` breve dentro de cada tienda, en español, que explique su diseño. En `store-antipatterns`, debe listar los tres anti-patrones y dónde están.

## Criterios de aceptación

- [ ] `pnpm dev:clean` y `pnpm dev:antipatterns` levantan las tiendas y se pueden navegar en `http://localhost:3000` y `http://localhost:3100`.
- [ ] `pnpm test:e2e` pasa para ambas tiendas.
- [ ] En `store-clean`, ningún microfrontend que no sea host importa módulos de más de 2 microfrontends distintos y no hay importaciones cruzadas entre `catalog` y `cart`.
- [ ] `store-antipatterns` difiere de `store-clean` **solo** en los tres anti-patrones. Incluye en el reporte la lista de diferencias.
- [ ] Ambas configuraciones de Module Federation usan solo valores literales (sin variables, funciones ni `process.env`).
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan. Los componentes cumplen los límites de tamaño y tienen TSDoc.
- [ ] Existe `docs/reports/T2-report.md`, que incluye las versiones de React, Rsbuild y Module Federation instaladas.
- [ ] PR abierto contra `main`.
