# T4: Mini-evaluación

**Rama:** `feat/t4-evaluation`
**Depende de:** T3 integrada en `main`.
**Lee antes:** `CLAUDE.md` y `docs/contract.md`, en especial la sección 4.

## Objetivo

Medir de forma reproducible qué tan bien detecta el analizador los anti-patrones de las dos tiendas, comparando sus hallazgos con `ground-truth.json`.

## Alcance

1. Paquete `evaluation/` con el script `pnpm evaluate`. El script usa el analizador como librería, sin lanzar procesos.
2. Por cada tienda, cuenta aciertos (VP), falsas alarmas (FP) y omisiones (FN), y calcula precisión, exhaustividad y tiempo de análisis, con la regla de coincidencia y el manejo de `N/A` del contrato (sección 4).
3. **Tiempo de análisis:** ejecuta el análisis de cada tienda **10 veces** y reporta la mediana, el mínimo y el máximo en milisegundos, para no depender de una sola medición.
4. Genera en `docs/results/`:
   - `evaluation.json`: todos los datos;
   - `evaluation.md`: en español, con una tabla por tienda, el total, la explicación de cada métrica en una línea, la fecha, las versiones de Node y del analizador, y el equipo usado (sistema operativo y procesador);
   - `store-clean/` y `store-antipatterns/`: copia de `report.json`, `report.md` y `graph.mmd` de cada tienda.
5. Pruebas unitarias del cálculo de métricas, incluidos los casos con denominador 0.

## Criterios de aceptación

- [ ] `pnpm evaluate` genera todos los archivos de `docs/results/` sin intervención manual.
- [ ] Los resultados coinciden con lo esperado. Si algo no coincide, **no ajustes las reglas para que coincida**: repórtalo como hallazgo de la evaluación.
- [ ] `evaluation.md` incluye una sección de **limitaciones**: los anti-patrones son sintéticos e introducidos a propósito, el umbral del hub es provisional y los resultados no se generalizan a proyectos reales.
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan.
- [ ] Existe `docs/reports/T4-report.md`. PR abierto contra `main`.
