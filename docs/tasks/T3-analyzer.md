# T3: Analizador `mfe-smells`

**Rama:** `feat/t3-analyzer`
**Depende de:** T2 integrada en `main`.
**Lee antes:** `CLAUDE.md` y `docs/contract.md`, en especial la sección 3.

## Objetivo

Construir la herramienta de línea de comandos que, **sin ejecutar** el proyecto analizado, extrae su estructura, construye el grafo de dependencias, detecta los tres anti-patrones y genera los reportes.

## Diseño sugerido de módulos

Cada módulo tiene una sola responsabilidad. Puedes ajustar los nombres si lo justificas en el reporte.

| Módulo           | Responsabilidad                                                                                                                          |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `discovery`      | Encontrar los microfrontends de una ruta                                                                                                 |
| `config-reader`  | Leer `module-federation.config.ts` y `package.json` con `ts-morph`; rechazar con un error claro las configuraciones que no son literales |
| `import-scanner` | Encontrar las importaciones de módulos remotos (estáticas y dinámicas) en `src/`                                                         |
| `graph`          | Construir el grafo y calcular los componentes fuertemente conexos (Tarjan)                                                               |
| `rules/`         | Un archivo por regla: `cyclic-dependency.ts`, `hub-like-dependency.ts` y `no-versioning.ts`, todas con la misma interfaz `Rule`          |
| `reporters/`     | `json-reporter.ts`, `markdown-reporter.ts` y `mermaid-reporter.ts`                                                                       |
| `cli`            | Leer argumentos, orquestar y definir los códigos de salida. Es el único lugar donde se permite `console`                                 |

Las reglas deben ser **extensibles**: agregar una regla nueva no debe obligar a modificar las demás.

## Alcance

1. Paquete `packages/analyzer` con su `package.json`, binario `mfe-smells` y script raíz `pnpm analyze <ruta>`.
2. Implementar el modelo, el grafo, las tres reglas y los tres formatos de salida, exactamente como dice el contrato (secciones 3.2 a 3.6).
3. **Pruebas unitarias (Vitest)** con mini proyectos de prueba propios dentro de `packages/analyzer/test/`, independientes de las tiendas de T2, que cubran como mínimo:
   - un ciclo directo de 2 microfrontends, un ciclo indirecto de 3 y un grafo sin ciclos;
   - un hub justo en el umbral, uno por debajo y el host excluido;
   - una versión ausente, la `0.0.0`, una URL sin versión y un microfrontend correctamente versionado;
   - una configuración no literal, que debe dar error claro y código de salida 2;
   - un remoto declarado sin uso y una importación de un remoto no declarado, que dan advertencias.
4. Cobertura del paquete de al menos 80 % de líneas y ramas, verificada en `pnpm test`.
5. Ejecutar el analizador sobre las dos tiendas de T2 e incluir en el reporte de la tarea los hallazgos de cada una.

## Criterios de aceptación

- [ ] `pnpm analyze fixtures/store-antipatterns` detecta exactamente los 3 anti-patrones de `ground-truth.json` y termina con código 1.
- [ ] `pnpm analyze fixtures/store-clean` no produce hallazgos y termina con código 0.
- [ ] El analizador no importa ni ejecuta código de las tiendas. Indica en el reporte cómo lo garantizaste.
- [ ] `report.json` cumple el formato de la sección 3.5 y las rutas usan `/`.
- [ ] `graph.mmd` se ve correctamente en GitHub. Incluye en el reporte una captura o el enlace al archivo.
- [ ] Cobertura de al menos 80 %. `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan.
- [ ] Existe `docs/reports/T3-report.md`. PR abierto contra `main`.
