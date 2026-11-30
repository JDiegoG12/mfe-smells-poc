# T1: Configuración del repositorio

**Rama:** `main` (única tarea con commits directos en `main`, porque el repositorio todavía no existe).
**Depende de:** nada.
**Lee antes:** `CLAUDE.md` y `docs/contract.md`.

## Objetivo

Dejar el repositorio listo, con herramientas de calidad, convenciones de commits, integración continua y publicado en GitHub, **sin código funcional todavía**.

## Alcance

1. Inicializar git en esta carpeta, en la rama `main`.
2. Crear el workspace de pnpm (`package.json` raíz, `pnpm-workspace.yaml` con `packages/*`, `fixtures/*/*` y `evaluation`). Incluir `packageManager`, `engines` y `.nvmrc` según `CLAUDE.md`.
3. Archivos base:
   - `.editorconfig`;
   - `.gitattributes` con `* text=auto eol=lf`;
   - `.gitignore` para node_modules, dist, coverage, reportes generados y archivos del sistema;
   - `.prettierrc`.
4. **ESLint** (configuración flat, `eslint.config.js`) con:
   - `typescript-eslint` en `strictTypeChecked`;
   - `eslint-plugin-jsdoc`: TSDoc obligatorio en funciones exportadas y no triviales;
   - reglas para React solo en `fixtures/`;
   - los límites de tamaño y complejidad de `CLAUDE.md` (`max-lines-per-function` 40, `complexity` 10, `max-depth` 3, `max-params` 4, `max-lines` 300);
   - la convención de nombrado con `@typescript-eslint/naming-convention`.
5. **TypeScript:** `tsconfig.base.json` con `strict: true` y opciones modernas, que los paquetes extenderán.
6. **Vitest** configurado a nivel de workspace (todavía sin pruebas: el comando debe pasar aunque no encuentre ninguna).
7. **Commits:** `commitlint` con `@commitlint/config-conventional` y los alcances de `CLAUDE.md`, más `husky` con el hook `commit-msg`. Incluye `lint-staged` para formatear al hacer commit.
8. **GitHub:**
   - `.github/workflows/ci.yml`: en push y PR a `main`, con Node 24 y pnpm 12, ejecuta `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck` y `pnpm test`;
   - `.github/pull_request_template.md`: resumen, tarea relacionada, lista de verificación de la definición de terminado y enlace al reporte.
9. **LICENSE** MIT con `Copyright (c) 2026 Juan Diego Gómez Garcés`.
10. **README.md** inicial en español: título, propósito en un párrafo, contexto académico, estado ("en construcción"), requisitos (Node 24.20.0 y pnpm 12.3.4) y licencia. Se completa en T5.
11. Scripts de la raíz: `lint`, `typecheck`, `test` y `format`. Los demás se agregan en sus tareas.
12. **Publicar en GitHub:** pide confirmación a Juan Diego antes de ejecutar:
    ```
    gh repo create JDiegoG12/mfe-smells-poc --public --source . --remote origin --description "Proof of concept: static detection of micro-frontend anti-patterns in Module Federation architectures"
    ```
    y luego `git push -u origin main`. Agrega los _topics_ `micro-frontends`, `module-federation`, `static-analysis`, `anti-patterns` y `software-architecture`.

## Criterios de aceptación

- [ ] `pnpm install`, `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan sin errores.
- [ ] Un commit con mensaje inválido (por ejemplo `cosas`) es **rechazado** por el hook. Pruébalo y reporta la salida, sin dejar ese commit.
- [ ] El historial usa Conventional Commits y tiene varios commits atómicos (por ejemplo `build(repo): ...`, `ci(ci): ...`, `docs(repo): ...`), no uno solo.
- [ ] El repositorio existe en GitHub, es público y el workflow de CI corre en verde.
- [ ] No hay emojis en ningún archivo.
- [ ] Existe `docs/reports/T1-report.md`.

## Al terminar

No hay PR en esta tarea. Sube a `main`, confirma que CI está en verde y avisa a Juan Diego.
