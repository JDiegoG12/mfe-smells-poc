# store-antipatterns

La **misma tienda** que [`store-clean`](../store-clean/README.md), con exactamente **tres
anti-patrones de arquitectura introducidos a proposito**. Sirve para comprobar que el analizador
los detecta.

Fuera de esos tres casos el diseno es identico al de `store-clean`: mismo dominio, mismos
componentes, mismas decisiones. Lo unico que cambia, aparte de los anti-patrones, son los nombres
de los paquetes (`@store-antipatterns/*`), los puertos (31xx en lugar de 30xx) y el titulo de cada
pagina.

## Microfrontends

| Microfrontend | Puerto | Rol                                     | Expone                           |
| ------------- | ------ | --------------------------------------- | -------------------------------- |
| `shell`       | 3100   | Host: monta las pantallas segun la ruta | nada                             |
| `catalog`     | 3101   | Lista y tarjeta de productos            | `./ProductList`, `./ProductCard` |
| `cart`        | 3102   | Carrito y mini carrito del encabezado   | `./CartPage`, `./MiniCart`       |
| `account`     | 3103   | Perfil del usuario                      | `./AccountPage`                  |
| `common`      | 3104   | Componentes visuales compartidos        | `./Button`, `./PriceTag`         |

## Los tres anti-patrones

Cada punto donde se introduce uno lleva el comentario
`// INTENTIONAL ANTI-PATTERN: <tipo> (see ground-truth.json)`.

### 1. `cyclic-dependency` entre `catalog` y `cart`

`catalog` y `cart` se importan mutuamente, asi que ya no se pueden desplegar ni razonar por
separado. Reemplaza la comunicacion por eventos de `store-clean`.

| Archivo                                   | Que se agrego                                   |
| ----------------------------------------- | ----------------------------------------------- |
| `catalog/module-federation.config.ts`     | el remoto `cart`                                |
| `catalog/src/components/product-list.tsx` | `import MiniCart from 'cart/MiniCart'`          |
| `catalog/src/remotes.d.ts`                | los tipos de `cart/MiniCart`                    |
| `cart/module-federation.config.ts`        | el remoto `catalog`                             |
| `cart/src/components/cart-page.tsx`       | `import ProductCard from 'catalog/ProductCard'` |
| `cart/src/remotes.d.ts`                   | los tipos de `catalog/ProductCard`              |

El ciclo es `catalog -> cart -> catalog`. Las dos tiendas conservan el canal de `CustomEvent`; el
anti-patron esta en los imports que se agregan encima, no en haber quitado el evento.

### 2. `hub-like-dependency` en `account`

La pantalla `account/AccountPage` integra fragmentos de **tres** microfrontends distintos
(`catalog`, `cart` y `common`) sin ser el host, con lo que se convierte en un punto central de
interdependencia. En `store-clean` solo consume `common`.

| Archivo                                   | Que se agrego                                                                            |
| ----------------------------------------- | ---------------------------------------------------------------------------------------- |
| `account/module-federation.config.ts`     | los remotos `catalog` y `cart`                                                           |
| `account/src/components/account-page.tsx` | `import MiniCart from 'cart/MiniCart'` e `import ProductCard from 'catalog/ProductCard'` |
| `account/src/remotes.d.ts`                | los tipos de los dos modulos remotos                                                     |

### 3. `no-versioning` en `cart`

`cart` no esta versionado, asi que sus consumidores no pueden fijar a que version se integran.

| Archivo                               | Que cambio                                                                 |
| ------------------------------------- | -------------------------------------------------------------------------- |
| `cart/package.json`                   | no tiene campo `version`                                                   |
| `cart/rsbuild.config.ts`              | sirve bajo `/cart` en lugar de `/cart/1.0.0`                               |
| `shell/module-federation.config.ts`   | referencia `cart@http://localhost:3102/cart/mf-manifest.json`, sin version |
| `catalog/module-federation.config.ts` | igual, sin version (remoto agregado por el anti-patron 1)                  |
| `account/module-federation.config.ts` | igual, sin version (remoto agregado por el anti-patron 2)                  |

Los demas microfrontends siguen versionados y servidos bajo su ruta `/<nombre>/1.0.0/`.

Cada punto de codigo de la tabla lleva el comentario
`// INTENTIONAL ANTI-PATTERN: no-versioning (see ground-truth.json)`. La excepcion es
`cart/package.json`: JSON no admite comentarios, asi que esa marca no se puede poner ahi. La
**ausencia** del campo `version` en ese archivo tambien es parte del anti-patron, y es la causa
que el contrato (seccion 2.4) revisa primero: sin `version`, `cart` no esta versionado aunque sus
URL tuvieran un segmento de version.

## Como ejecutarla

Desde la raiz del repositorio:

```bash
pnpm dev:antipatterns
```

Luego abre <http://localhost:3100>. La tienda funciona igual que la limpia: los anti-patrones son
defectos de **arquitectura**, no errores de ejecucion, y por eso hace falta analisis estatico para
encontrarlos.

## Respuestas correctas

`ground-truth.json` declara los tres hallazgos esperados, con la lista `microfrontends` ordenada
alfabeticamente:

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
