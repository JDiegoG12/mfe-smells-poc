# T6: Comandos para levantar las tiendas compiladas

**Rama:** `feat/t6-start-scripts`
**Depende de:** T5 integrada en `main` (versión 0.1.0 publicada).
**Lee antes:** `CLAUDE.md`, `docs/contract.md`, `README.md`, el `package.json` raíz, el script `preview` de cada microfrontend y la configuración de las pruebas e2e en `tests/e2e/` (`store-config.ts`, `playwright.clean.config.ts` y `playwright.antipatterns.config.ts`).

## Objetivo

Poder levantar cada tienda ya compilada con un solo comando y dejarla encendida, para hacer demostraciones en vivo con carga inmediata y menor consumo de memoria que los servidores de desarrollo.

## Alcance

1. Scripts `start:clean` y `start:antipatterns` en el `package.json` raíz. Cada uno:
   - compila los 5 microfrontends de su tienda, igual que `test:e2e:clean` y `test:e2e:antipatterns`;
   - los sirve todos a la vez con sus scripts `preview` existentes, usando `concurrently` con nombres y colores por microfrontend, igual que `dev:clean` y `dev:antipatterns`;
   - queda encendido hasta que el usuario lo detiene con `Ctrl+C`, y entonces cierra los 5 servidores juntos;
   - respeta los puertos y las rutas del contrato (secciones 2.4, 2.5 y 2.7): rutas versionadas en `store-clean` y `cart` sin versión en `store-antipatterns`. La raíz de cada tienda (`http://localhost:3000` y `http://localhost:3100`) sigue redirigiendo al shell;
   - funciona en Windows (PowerShell).
2. Reutilizar lo que ya existe, sin duplicar lógica. Si hace falta un script auxiliar, cumple todos los estándares de `CLAUDE.md`.
3. README, sección "Uso": subsección "Levantar las tiendas compiladas (recomendado para demostraciones)", en español y sin emojis, con los dos comandos, las URL de cada tienda, cómo detenerlas y en qué se diferencian de `dev:clean` y `dev:antipatterns` (compilación previa, carga inmediata y menor consumo de memoria).
4. `CHANGELOG.md`: entrada en la sección de cambios sin publicar, categoría de lo agregado. Sin cambiar la versión ni crear etiquetas ni _releases_.

Fuera de alcance: el analizador, las reglas, el código de las tiendas, la evaluación y los resultados de `docs/results/`.

## Criterios de aceptación

- [ ] `pnpm start:clean` compila `store-clean`, levanta sus 5 microfrontends en los puertos 3000 a 3004 y el shell carga en `http://localhost:3000`.
- [ ] `pnpm start:antipatterns` compila `store-antipatterns`, levanta sus 5 microfrontends en los puertos 3100 a 3104 y el shell carga en `http://localhost:3100`.
- [ ] Los 5 `mf-manifest.json` de cada tienda responden en sus rutas del contrato (`cart` sin versión en `store-antipatterns`).
- [ ] Las dos tiendas pueden estar encendidas a la vez, en dos terminales, sin conflicto de puertos.
- [ ] `Ctrl+C` detiene los 5 servidores y no deja procesos ni puertos ocupados.
- [ ] La salida de cada microfrontend se distingue por nombre y color, como en `dev:clean` y `dev:antipatterns`.
- [ ] El README documenta los comandos en la sección "Uso" y `CHANGELOG.md` tiene la entrada sin publicar.
- [ ] `pnpm format:check`, `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan sin errores.
- [ ] Existe `docs/reports/T6-report.md`. PR abierto contra `main`.
