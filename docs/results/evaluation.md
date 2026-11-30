# Evaluación de mfe-smells

## Condiciones de la ejecución

- Fecha: 2026-11-30T04:39:08.511Z
- Node.js: v24.20.0
- Analizador: mfe-smells 0.1.0
- Sistema operativo: win32 10.0.26300 (x64)
- Procesador: AMD Ryzen 7 7445HS w/ Radeon 740M Graphics, 12 núcleos lógicos
- Memoria: 15,3 GiB
- Umbral del hub: 3
- Corridas por tienda: 10

Estos datos se leen de Node.js (`os.platform()`, `os.release()`, `os.cpus()`), no se escriben a mano.

## Tienda `store-clean`

| Métrica | Valor |
| --- | --- |
| Aciertos (VP) | 0 |
| Falsas alarmas (FP) | 0 |
| Omisiones (FN) | 0 |
| Precisión | N/A |
| Exhaustividad | N/A |
| Tiempo de análisis, mediana | 35,8 ms |
| Tiempo de análisis, mínimo | 32,5 ms |
| Tiempo de análisis, máximo | 118,1 ms |
| Mismos hallazgos en todas las corridas | sí |
| Advertencias de configuración | 0 |

Esperados (`ground-truth.json`): ninguno.

Encontrados por el analizador: ninguno.

## Tienda `store-antipatterns`

| Métrica | Valor |
| --- | --- |
| Aciertos (VP) | 3 |
| Falsas alarmas (FP) | 0 |
| Omisiones (FN) | 0 |
| Precisión | 1,00 (100,0 %) |
| Exhaustividad | 1,00 (100,0 %) |
| Tiempo de análisis, mediana | 35,3 ms |
| Tiempo de análisis, mínimo | 29,1 ms |
| Tiempo de análisis, máximo | 42,5 ms |
| Mismos hallazgos en todas las corridas | sí |
| Advertencias de configuración | 0 |

Esperados (`ground-truth.json`): `cyclic-dependency` (cart, catalog); `hub-like-dependency` (account); `no-versioning` (cart).

Encontrados por el analizador: `cyclic-dependency` (cart, catalog); `hub-like-dependency` (account); `no-versioning` (cart).

## Total

| Métrica | Valor |
| --- | --- |
| Aciertos (VP) | 3 |
| Falsas alarmas (FP) | 0 |
| Omisiones (FN) | 0 |
| Precisión | 1,00 (100,0 %) |
| Exhaustividad | 1,00 (100,0 %) |
| Tiempo de análisis, suma de medianas | 71,1 ms |

## Qué significa cada métrica

- **VP (acierto):** hallazgo con una entrada en `ground-truth.json` del mismo tipo y con la misma lista de microfrontends.
- **FP (falsa alarma):** hallazgo sin pareja en `ground-truth.json`.
- **FN (omisión):** entrada de `ground-truth.json` que ningún hallazgo encontró.
- **Precisión = VP / (VP + FP):** qué parte de lo que reporta el analizador es real; `N/A` si no reportó nada.
- **Exhaustividad = VP / (VP + FN):** qué parte de los anti-patrones reales encontró; `N/A` si no había ninguno.
- **Tiempo de análisis:** mediana, mínimo y máximo de las corridas de cada tienda, medidos alrededor de `analyzeStore`.

## Diferencias con las respuestas correctas

Ninguna. Los hallazgos coinciden exactamente con `ground-truth.json` en todas las tiendas.

## Limitaciones

- **Los anti-patrones son sintéticos.** Se introdujeron a propósito en `store-antipatterns`, marcados y documentados, por quien escribió también el analizador. Una coincidencia perfecta muestra que las reglas detectan lo que el contrato define, no que detecten los anti-patrones tal como aparecen en proyectos reales.
- **El umbral del hub es provisional.** `hubThreshold = 3` no viene del catálogo de anti-patrones, que no define un valor numérico; con otro umbral, `hub-like-dependency` cambiaría.
- **Los resultados no se generalizan a proyectos reales.** Son dos tiendas pequeñas, de 5 microfrontends, con configuraciones literales y una sola forma de nombrar los remotos. Proyectos reales con configuraciones calculadas, remotos cargados en tiempo de ejecución o importaciones con especificadores dinámicos quedan fuera de lo que el análisis estático puede ver.
- **Muestra mínima.** Con 3 anti-patrones esperados en total, cada acierto o error mueve las métricas en una tercera parte; los porcentajes no tienen valor estadístico.
- **Los tiempos dependen del equipo.** Se miden en la máquina descrita arriba e incluyen el arranque de ts-morph en la primera corrida; por eso se reporta la mediana.
