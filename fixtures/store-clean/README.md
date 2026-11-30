# store-clean

Tienda en línea mínima construida con React, Rsbuild y Module Federation 2.0. Es la referencia
**sin anti-patrones**: sirve para comprobar que el analizador no reporta hallazgos falsos.

## Microfrontends

| Microfrontend | Puerto | Rol                                     | Expone                           |
| ------------- | ------ | --------------------------------------- | -------------------------------- |
| `shell`       | 3000   | Host: monta las pantallas según la ruta | nada                             |
| `catalog`     | 3001   | Lista y tarjeta de productos            | `./ProductList`, `./ProductCard` |
| `cart`        | 3002   | Carrito y mini carrito del encabezado   | `./CartPage`, `./MiniCart`       |
| `account`     | 3003   | Perfil del usuario                      | `./AccountPage`                  |
| `common`      | 3004   | Componentes visuales compartidos        | `./Button`, `./PriceTag`         |

Los datos de productos y del usuario son estáticos: no hay backend.

## Decisiones de diseño

- **El host es el único que compone.** `shell` monta `catalog`, `cart` y `account` según la ruta
  (`#/catalog`, `#/cart`, `#/account`) y coloca `cart/MiniCart` en el encabezado. Componer
  fragmentos de varios microfrontends es precisamente su función.
- **Las pantallas que no son del host dependen de un solo microfrontend.** `catalog`, `cart` y
  `account` consumen únicamente módulos de `common`. Ninguna integra fragmentos de más de dos
  microfrontends distintos.
- **`catalog` y `cart` no se importan entre sí.** Cuando el comprador agrega un producto,
  `catalog` emite un `CustomEvent` del navegador (`store:product-added`) y `cart` lo escucha. Cada
  uno declara el nombre del evento por su cuenta, en `catalog/src/product-added-event.ts` y en
  `cart/src/cart-state.ts`: importarlo de uno al otro volvería a acoplarlos, que es justo lo que
  este canal evita.
- **Todos los microfrontends están versionados.** Cada `package.json` tiene `version` `1.0.0` y
  cada consumidor lo referencia con la versión en la ruta de la URL, por ejemplo
  `common@http://localhost:3004/common/1.0.0/mf-manifest.json`. Cada microfrontend sirve sus
  archivos bajo esa misma ruta (`server.base` y `assetPrefix` de Rsbuild), y la raíz del host
  redirige a ella, de modo que `http://localhost:3000` sigue funcionando.
- **La configuración de Module Federation usa solo valores literales.** Sin variables calculadas,
  sin funciones y sin leer variables de entorno, para que el analizador pueda leerla como árbol
  sintáctico sin ejecutar nada.
- **Cada entrada tiene una frontera asíncrona.** `src/index.ts` solo hace
  `void import('./bootstrap')`. Module Federation necesita ese salto para negociar las
  dependencias compartidas antes de evaluar cualquier módulo remoto; sin él, el runtime falla con
  `RUNTIME-006`.
- **Los estilos viven junto al componente que los usa.** Así un módulo expuesto llega al host con
  su propio CSS. Los colores se leen de variables con valor por omisión
  (`var(--mfe-accent, #2f6f4f)`), de modo que un fragmento se ve bien tanto dentro del host como
  en su vista aislada.

## Cómo ejecutarla

Desde la raíz del repositorio:

```bash
pnpm dev:clean
```

Luego abre <http://localhost:3000>. Cada microfrontend también se puede abrir por separado en su
propio puerto, donde muestra una vista de prueba de los módulos que expone.

## Respuestas correctas

`ground-truth.json` declara un arreglo `antiPatterns` vacío: esta tienda no tiene ningún
anti-patrón.
