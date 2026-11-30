# store-clean

Tienda en linea minima construida con React, Rsbuild y Module Federation 2.0. Es la referencia
**sin anti-patrones**: sirve para comprobar que el analizador no reporta hallazgos falsos.

## Microfrontends

| Microfrontend | Puerto | Rol                                     | Expone                           |
| ------------- | ------ | --------------------------------------- | -------------------------------- |
| `shell`       | 3000   | Host: monta las pantallas segun la ruta | nada                             |
| `catalog`     | 3001   | Lista y tarjeta de productos            | `./ProductList`, `./ProductCard` |
| `cart`        | 3002   | Carrito y mini carrito del encabezado   | `./CartPage`, `./MiniCart`       |
| `account`     | 3003   | Perfil del usuario                      | `./AccountPage`                  |
| `common`      | 3004   | Componentes visuales compartidos        | `./Button`, `./PriceTag`         |

Los datos de productos y del usuario son estaticos: no hay backend.

## Decisiones de diseno

- **El host es el unico que compone.** `shell` monta `catalog`, `cart` y `account` segun la ruta
  (`#/catalog`, `#/cart`, `#/account`) y coloca `cart/MiniCart` en el encabezado. Componer
  fragmentos de varios microfrontends es precisamente su funcion.
- **Las pantallas que no son del host dependen de un solo microfrontend.** `catalog`, `cart` y
  `account` consumen unicamente modulos de `common`. Ninguna integra fragmentos de mas de dos
  microfrontends distintos.
- **`catalog` y `cart` no se importan entre si.** Cuando el comprador agrega un producto,
  `catalog` emite un `CustomEvent` del navegador (`store:product-added`) y `cart` lo escucha. Cada
  uno declara el nombre del evento por su cuenta, en `catalog/src/product-added-event.ts` y en
  `cart/src/cart-state.ts`: importarlo de uno al otro volveria a acoplarlos, que es justo lo que
  este canal evita.
- **Todos los microfrontends estan versionados.** Cada `package.json` tiene `version` `1.0.0` y
  cada consumidor lo referencia con la version en la ruta de la URL, por ejemplo
  `common@http://localhost:3004/common/1.0.0/mf-manifest.json`. Cada microfrontend sirve sus
  archivos bajo esa misma ruta (`server.base` y `assetPrefix` de Rsbuild), y la raiz del host
  redirige a ella, de modo que `http://localhost:3000` sigue funcionando.
- **La configuracion de Module Federation usa solo valores literales.** Sin variables calculadas,
  sin funciones y sin leer variables de entorno, para que el analizador pueda leerla como arbol
  sintactico sin ejecutar nada.
- **Cada entrada tiene una frontera asincrona.** `src/index.ts` solo hace
  `void import('./bootstrap')`. Module Federation necesita ese salto para negociar las
  dependencias compartidas antes de evaluar cualquier modulo remoto; sin el, el runtime falla con
  `RUNTIME-006`.
- **Los estilos viven junto al componente que los usa.** Asi un modulo expuesto llega al host con
  su propio CSS. Los colores se leen de variables con valor por omision
  (`var(--mfe-accent, #2f6f4f)`), de modo que un fragmento se ve bien tanto dentro del host como
  en su vista aislada.

## Como ejecutarla

Desde la raiz del repositorio:

```bash
pnpm dev:clean
```

Luego abre <http://localhost:3000>. Cada microfrontend tambien se puede abrir por separado en su
propio puerto, donde muestra una vista de prueba de los modulos que expone.

## Respuestas correctas

`ground-truth.json` declara un arreglo `antiPatterns` vacio: esta tienda no tiene ningun
anti-patron.
