# T5: Documentación final y versión 0.1.0

**Rama:** `docs/t5-readme-release`
**Depende de:** T4 integrada en `main`.
**Lee antes:** `CLAUDE.md`, `docs/contract.md`, `docs/results/evaluation.md` y todos los reportes en `docs/reports/`.

## Objetivo

Dejar el repositorio listo para que el profesor lo revise: documentación completa, clara y profesional, y una versión publicada.

## Alcance

1. **README.md** final en español, sin emojis, con estas secciones:
   1. Título y descripción en dos líneas.
   2. Contexto académico: curso, universidad, autor y relación con la propuesta de proyecto de grado.
   3. Problema que aborda, en un párrafo, citando el catálogo de Silva, Rodrigues y Conte (ICSE 2025).
   4. Qué hace la herramienta, con un diagrama Mermaid del flujo: proyecto -> lectura de configuración e imports -> grafo -> reglas -> reportes.
   5. Anti-patrones detectados: tabla con el nombre, la definición del catálogo y la regla estática usada.
   6. Requisitos e instalación, paso a paso para Windows.
   7. Uso: cómo levantar las tiendas, ejecutar el analizador y ejecutar la evaluación, con ejemplos de salida.
   8. Resultados de la evaluación: tabla resumida y enlace a `docs/results/evaluation.md`. Incluye el grafo de `store-antipatterns`.
   9. Estructura del repositorio.
   10. Decisiones de diseño y limitaciones (umbral provisional, solo Module Federation, configuraciones literales, anti-patrones sintéticos).
   11. Trabajo futuro: el enlace con los objetivos de la propuesta de grado.
   12. Convenciones del proyecto: Conventional Commits, estándares de código y flujo de ramas.
   13. Cómo citar, en formato APA, y licencia.
2. **CHANGELOG.md** en formato _Keep a Changelog_, generado a partir de los Conventional Commits.
3. Versión `0.1.0` en `packages/analyzer/package.json`.
4. Después del merge, y solo con confirmación de Juan Diego: crear la etiqueta `v0.1.0` y un _release_ en GitHub (`gh release create v0.1.0`) con notas en español.

## Criterios de aceptación

- [ ] Una persona que clona el repositorio puede seguir el README de principio a fin sin ayuda y obtener los mismos resultados.
- [ ] Todos los enlaces del README funcionan y los diagramas Mermaid se ven en GitHub.
- [ ] Sin emojis en ningún archivo del repositorio. Verifícalo con una búsqueda y reporta el comando usado.
- [ ] Existe `docs/reports/T5-report.md`. PR abierto contra `main`.
