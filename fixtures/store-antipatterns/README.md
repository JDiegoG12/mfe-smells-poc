# store-antipatterns

La **misma tienda** que [`store-clean`](../store-clean/README.md), con exactamente **tres
anti-patrones de arquitectura introducidos a propósito**. Sirve para comprobar que el analizador
los detecta.

Fuera de esos tres casos el diseño es idéntico al de `store-clean`: mismo dominio, mismos
componentes, mismas decisiones. Lo único que cambia, aparte de los anti-patrones, son los nombres
de los paquetes (`@store-antipatterns/*`), los puertos (31xx en lugar de 30xx) y el título de cada
página.

## Microfrontends

| Microfrontend | Puerto | Rol                                     | Expone                           |
| ------------- | ------ | --------------------------------------- | -------------------------------- |
| `shell`       | 3100   | Host: monta las pantallas según la ruta | nada                             |
| `catalog`     | 3101   | Lista y tarjeta de productos            | `./ProductList`, `./ProductCard` |
| `cart`        | 3102   | Carrito y mini carrito del encabezado   | `./CartPage`, `./MiniCart`       |
| `account`     | 3103   | Perfil del usuario                      | `./AccountPage`                  |
| `common`      | 3104   | Componentes visuales compartidos        | `./Button`, `./PriceTag`         |

## Los tres anti-patrones

Cada punto donde se introduce uno lleva el comentario
`// INTENTIONAL ANTI-PATTERN: <tipo> (see ground-truth.json)`.

Los módulos remotos que agregan el ciclo y el hub se cargan con `React.lazy` y un `import()`
dinámico, no con un `import` estático. Con `import` estáticos, el runtime de Module Federation
quedaba esperando la inicialización del ciclo y la tienda no mostraba nada, sin ningún error en
la consola (ver [`docs/reports/T2-report.md`](../../docs/reports/T2-report.md)). Para el
analizador no hay diferencia: un `import('cart/MiniCart')` crea la misma dependencia entre
microfrontends que un `import` estático.

### 1. `cyclic-dependency` entre `catalog` y `cart`

`catalog` y `cart` se importan mutuamente, así que ya no se pueden desplegar ni razonar por
separado. Reemplaza la comunicación por eventos de `store-clean`.

| Archivo                                   | Qué se agregó                                                          |
| ----------------------------------------- | ---------------------------------------------------------------------- |
| `catalog/module-federation.config.ts`     | el remoto `cart`                                                       |
| `catalog/src/components/product-list.tsx` | `const MiniCart = lazy(async () => import('cart/MiniCart'));`          |
| `catalog/src/remotes.d.ts`                | los tipos de `cart/MiniCart`                                           |
| `cart/module-federation.config.ts`        | el remoto `catalog`                                                    |
| `cart/src/components/cart-page.tsx`       | `const ProductCard = lazy(async () => import('catalog/ProductCard'));` |
| `cart/src/remotes.d.ts`                   | los tipos de `catalog/ProductCard`                                     |

El ciclo es `catalog -> cart -> catalog`. Las dos tiendas conservan el canal de `CustomEvent`; el
anti-patrón está en las importaciones que se agregan encima, no en haber quitado el evento.

### 2. `hub-like-dependency` en `account`

La pantalla `account/AccountPage` integra fragmentos de **tres** microfrontends distintos
(`catalog`, `cart` y `common`) sin ser el host, con lo que se convierte en un punto central de
interdependencia. En `store-clean` solo consume `common`, con los `import` estáticos de
`common/Button` y `common/PriceTag`, que se mantienen.

| Archivo                                   | Qué se agregó                                                                                                                          |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `account/module-federation.config.ts`     | los remotos `catalog` y `cart`                                                                                                         |
| `account/src/components/account-page.tsx` | `const MiniCart = lazy(async () => import('cart/MiniCart'));` y `const ProductCard = lazy(async () => import('catalog/ProductCard'));` |
| `account/src/remotes.d.ts`                | los tipos de los dos módulos remotos                                                                                                   |

### 3. `no-versioning` en `cart`

`cart` no está versionado, así que sus consumidores no pueden fijar a qué versión se integran.

| Archivo                               | Qué cambió                                                                 |
| ------------------------------------- | -------------------------------------------------------------------------- |
| `cart/package.json`                   | no tiene campo `version`                                                   |
| `cart/rsbuild.config.ts`              | sirve bajo `/cart` en lugar de `/cart/1.0.0`                               |
| `shell/module-federation.config.ts`   | referencia `cart@http://localhost:3102/cart/mf-manifest.json`, sin versión |
| `catalog/module-federation.config.ts` | igual, sin versión (remoto agregado por el anti-patrón 1)                  |
| `account/module-federation.config.ts` | igual, sin versión (remoto agregado por el anti-patrón 2)                  |

Los demás microfrontends siguen versionados y servidos bajo su ruta `/<nombre>/1.0.0/`.

Cada punto de código de la tabla lleva el comentario
`// INTENTIONAL ANTI-PATTERN: no-versioning (see ground-truth.json)`. La excepción es
`cart/package.json`: JSON no admite comentarios, así que esa marca no se puede poner ahí. La
**ausencia** del campo `version` en ese archivo también es parte del anti-patrón, y es la causa
que el contrato (sección 2.4) revisa primero: sin `version`, `cart` no está versionado aunque sus
URL tuvieran un segmento de versión.

## Cómo ejecutarla

Desde la raíz del repositorio:

```bash
pnpm dev:antipatterns
```

Luego abre <http://localhost:3100>. La tienda funciona igual que la limpia: los anti-patrones son
defectos de **arquitectura**, no errores de ejecución, y por eso hace falta análisis estático para
encontrarlos.

## Respuestas correctas

`ground-truth.json` declara los tres hallazgos esperados, con la lista `microfrontends` ordenada
alfabéticamente:

```json
{
  "fixture": "store-antipatterns",
  "antiPatterns": [
    { "type": "cyclic-dependency", "microfrontends": ["cart", "catalog"] },
    { "type": "hub-like-dependency", "microfrontends": ["account"] },
    { "type": "no-versioning", "microfrontends": ["cart"] }
  ]
}
```
