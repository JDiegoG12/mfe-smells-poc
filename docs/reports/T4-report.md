# Reporte T4: Mini-evaluación

## Resumen

Se creó el paquete `evaluation/` con el script `pnpm evaluate`. Usa el analizador como librería, sin
lanzar procesos: analiza cada tienda 10 veces, compara los hallazgos con `ground-truth.json` según
la regla de la sección 4 del contrato y escribe en `docs/results/` los archivos `evaluation.json`,
`evaluation.md` y una copia de los tres reportes de cada tienda. El resultado coincide con lo
esperado: en `store-antipatterns` hay 3 aciertos, 0 falsas alarmas y 0 omisiones; en `store-clean`,
que no tiene anti-patrones, no hay nada que acertar ni que reportar, y la precisión y la
exhaustividad son `N/A`. No hubo que tocar ninguna regla del analizador.

## Criterios de aceptación

| Criterio                                                                             | Estado   | Evidencia (archivo o comando)                                                                                         |
| ------------------------------------------------------------------------------------ | -------- | --------------------------------------------------------------------------------------------------------------------- |
| `pnpm evaluate` genera todos los archivos de `docs/results/` sin intervención manual | Cumplido | `pnpm evaluate` escribe los 8 archivos; `git status` queda limpio después de regenerarlos (Prettier no los reescribe) |
| Los resultados coinciden con lo esperado; si no, se reporta sin ajustar las reglas   | Cumplido | Coinciden; sección "Resultados". Ninguna regla del analizador cambió en esta tarea                                    |
| `evaluation.md` incluye la sección de limitaciones                                   | Cumplido | `docs/results/evaluation.md`, sección "Limitaciones"; lo comprueba `evaluation/test/evaluation.test.ts`               |
| `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan                                    | Cumplido | Sección "Resultado de las verificaciones"                                                                             |
| Existe `docs/reports/T4-report.md`. PR abierto contra `main`                         | Cumplido | Este archivo; rama `feat/t4-evaluation`                                                                               |

Requisitos del alcance:

| Requisito                                                                                   | Dónde                                                                                      |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Usa el analizador como librería, sin procesos                                               | `evaluation/src/evaluate-store.ts` llama a `analyzeStore` de `@mfe-smells/analyzer`        |
| VP, FP, FN, precisión, exhaustividad y `N/A`                                                | `evaluation/src/metrics.ts`                                                                |
| 10 corridas por tienda con mediana, mínimo y máximo                                         | `evaluateStore` y `summarizeTimings`; `evaluation.json` guarda las 10 mediciones           |
| `evaluation.md` en español con tabla por tienda, total, métricas, fecha, versiones y equipo | `evaluation/src/render-markdown.ts`                                                        |
| Sistema operativo y procesador leídos de Node                                               | `evaluation/src/environment.ts`: `os.platform()`, `os.release()`, `os.arch()`, `os.cpus()` |
| Copia de `report.json`, `report.md` y `graph.mmd` por tienda                                | `docs/results/store-clean/` y `docs/results/store-antipatterns/`                           |
| Pruebas del cálculo de métricas con denominador 0                                           | `evaluation/test/metrics.test.ts`                                                          |

## Resultados

Ejecución del 30 de noviembre de 2026 (UTC), registrada en `docs/results/evaluation.json`. El equipo
lo describe Node: Windows (`win32` 10.0.26300, x64), AMD Ryzen 7 7445HS con 12 núcleos lógicos y
15,3 GiB de memoria, Node.js v24.20.0, analizador 0.1.0.

| Tienda               | VP  | FP  | FN  | Precisión | Exhaustividad | Mediana                    | Mínimo  | Máximo   |
| -------------------- | --- | --- | --- | --------- | ------------- | -------------------------- | ------- | -------- |
| `store-clean`        | 0   | 0   | 0   | N/A       | N/A           | 35,8 ms                    | 32,5 ms | 118,1 ms |
| `store-antipatterns` | 3   | 0   | 0   | 1,00      | 1,00          | 35,3 ms                    | 29,1 ms | 42,5 ms  |
| **Total**            | 3   | 0   | 0   | 1,00      | 1,00          | 71,1 ms (suma de medianas) |         |          |

- Los tres aciertos son `cyclic-dependency` (`cart`, `catalog`), `hub-like-dependency` (`account`) y
  `no-versioning` (`cart`), los mismos de `ground-truth.json`.
- **No hubo diferencias con las respuestas correctas**, así que no hay nada que reportar como
  hallazgo de la evaluación.
- Las 10 corridas de cada tienda dieron exactamente los mismos hallazgos.
- **Observación sobre los tiempos.** La primera corrida es mucho más lenta (118 ms en
  `store-clean`) que las siguientes (unos 35 ms): incluye la carga de ts-morph y la compilación JIT
  de Node. Por eso la mediana es la medida representativa. Por la misma razón, el tiempo de una
  sola ejecución de `pnpm analyze` (unos 120 ms, T3) es el de un arranque en frío.

## Decisiones tomadas

- **La copia de los reportes se genera, no se copia.** En lugar de ejecutar `pnpm analyze` y copiar
  archivos, la evaluación llama a `writeReports` del analizador con el resultado de la última
  corrida. El contenido es el mismo que produce la línea de comandos y no hace falta lanzar procesos.
- **`N/A` también en `evaluation.json`.** La precisión y la exhaustividad son un número o la cadena
  `"N/A"`, para que el JSON diga lo mismo que el contrato y no un `null` que alguien podría leer como 0.
- **Regla de coincidencia estricta.** Una entrada esperada solo puede emparejarse con un hallazgo,
  así que un hallazgo duplicado cuenta como falsa alarma. La lista de microfrontends se compara tal
  como viene, sin reordenarla: el contrato exige que esté ordenada, y el lector de
  `ground-truth.json` rechaza una lista desordenada en lugar de corregirla en silencio.
- **Total.** VP, FP y FN se suman entre tiendas y la precisión y la exhaustividad se calculan sobre
  la suma, no como promedio de las tiendas. El tiempo total es la suma de las medianas.
- **El tiempo se mide alrededor de `analyzeStore`**, con `performance.now()` y redondeado a
  centésimas de milisegundo. Incluye leer los archivos, construir el grafo y aplicar las reglas,
  pero no escribir los reportes.
- **`docs/results` en `.prettierignore`.** Son archivos generados: si Prettier los reformateara,
  cada `pnpm evaluate` rompería `pnpm format:check` y habría que intervenir a mano. ESLint ya los
  ignoraba.
- **Comprobación de determinismo.** `evaluation.json` registra si las 10 corridas dieron los mismos
  hallazgos (`isDeterministic`), porque una métrica sobre un resultado que cambia entre corridas no
  tendría sentido.
- **Memoria total del equipo.** Además del sistema operativo y el procesador, `evaluation.md` incluye
  la memoria total (`os.totalmem()`), útil para interpretar los tiempos.

## Desviaciones del contrato

Ninguna.

## Versiones instaladas

Ninguna librería nueva. El paquete `evaluation` usa `@mfe-smells/analyzer` (`workspace:*`) y las
mismas versiones de la raíz para `typescript` (6.0.3) y `@types/node` (24.19.4).

## Resultado de las verificaciones

`pnpm lint`

```text
$ eslint .
(sin salida: 0 errores, 0 advertencias)
```

`pnpm typecheck`

```text
Scope: 12 of 13 workspace projects
evaluation typecheck: Done
packages/analyzer typecheck: Done
fixtures/store-clean/* y fixtures/store-antipatterns/* typecheck: Done
```

`pnpm test`

```text
 Test Files  10 passed (10)
      Tests  111 passed (111)

Lines        : 99.76% ( 424/425 )
Branches     : 90.94% ( 231/254 )
```

`pnpm evaluate`

```text
store-clean: VP 0, FP 0, FN 0, precision N/A, recall N/A, median 35.8 ms
store-antipatterns: VP 3, FP 0, FN 0, precision 1,00 (100,0 %), recall 1,00 (100,0 %), median 35.34 ms
total: precision 1,00 (100,0 %), recall 1,00 (100,0 %)
Results written to docs/results
```

`pnpm format:check` pasa sobre los archivos del repositorio. En mi equipo marca además
`.claude/settings.local.json`, un archivo local de configuración del asistente que git ignora y que
no llega al CI.

## Pendientes o riesgos

- **Las métricas perfectas no prueban generalidad.** Como dice la sección de limitaciones de
  `evaluation.md`: los anti-patrones son sintéticos, el umbral del hub es provisional, la muestra es
  de 3 anti-patrones y los resultados no se generalizan a proyectos reales.
- **Cada `pnpm evaluate` cambia los archivos de `docs/results/`**, al menos la fecha y los tiempos.
  Es lo esperado, pero conviene regenerarlos solo cuando se quiera actualizar la medición publicada.
- **Los tiempos dependen del equipo y de la carga del momento.** Se publican con la descripción del
  equipo para que se puedan interpretar.
