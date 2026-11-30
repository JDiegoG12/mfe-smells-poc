# mfe-smells-poc

Prueba de concepto para la **detección estática de anti-patrones estructurales en arquitecturas
de microfrontends** construidas con Module Federation.

## Propósito

El proyecto demuestra que es factible identificar automáticamente anti-patrones de arquitectura
entre microfrontends (dependencias cíclicas, dependencias en estrella y ausencia de versionado)
analizando únicamente el código fuente y la configuración de Module Federation, sin ejecutar ni
desplegar el sistema analizado. Para ello se construyen dos tiendas de ejemplo equivalentes, una
limpia y otra con anti-patrones introducidos a propósito, y una herramienta de línea de comandos
(`mfe-smells`) que lee la configuración y el código como árbol sintáctico, deriva el grafo de
dependencias entre microfrontends, aplica las reglas de detección y compara sus hallazgos con las
respuestas correctas declaradas en cada tienda.

## Contexto académico

Trabajo de Juan Diego Gómez Garcés para el curso de Arquitectura de Microservicios de la
Universidad del Cauca. Las definiciones de los anti-patrones provienen del catálogo de Silva,
Rodrigues y Conte (2025), presentado en ICSE 2025:
<https://github.com/nabsonp/micro-frontends-anti-patterns>

## Estado

**En construcción.** Por ahora el repositorio solo contiene la configuración de calidad,
convenciones e integración continua. La especificación técnica completa, que es la fuente de
verdad del proyecto, está en [`docs/contract.md`](docs/contract.md).

## Requisitos

| Herramienta | Versión |
| ----------- | ------- |
| Node.js     | 24.20.0 |
| pnpm        | 12.3.4  |

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
```

## Licencia

MIT. Consulta el archivo [LICENSE](LICENSE).
