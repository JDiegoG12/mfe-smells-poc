# mfe-smells report: fixtures/store-antipatterns

- Tool: mfe-smells 0.1.0
- Analyzed at: 2026-11-30T04:15:35.630Z (119 ms)
- Hub threshold: 3
- Micro frontends: 5, edges: 10
- Findings: 3, warnings: 0

## Micro frontends

| Name    | Version | Host | Exposes                  | Remotes                | Remote imports |
| ------- | ------- | ---- | ------------------------ | ---------------------- | -------------- |
| account | 1.0.0   | no   | AccountPage              | cart, catalog, common  | 4              |
| cart    | (none)  | no   | CartPage, MiniCart       | catalog, common        | 4              |
| catalog | 1.0.0   | no   | ProductCard, ProductList | cart, common           | 3              |
| common  | 1.0.0   | no   | Button, PriceTag         | -                      | 0              |
| shell   | 1.0.0   | yes  | -                        | account, cart, catalog | 4              |

## Edges

| From    | To      | Modules            |
| ------- | ------- | ------------------ |
| account | cart    | MiniCart           |
| account | catalog | ProductCard        |
| account | common  | Button, PriceTag   |
| cart    | catalog | ProductCard        |
| cart    | common  | Button, PriceTag   |
| catalog | cart    | MiniCart           |
| catalog | common  | Button, PriceTag   |
| shell   | account | AccountPage        |
| shell   | cart    | CartPage, MiniCart |
| shell   | catalog | ProductList        |

## Findings

| Type                | Micro frontends | Message                                                                                                                                                                        |
| ------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| cyclic-dependency   | cart, catalog   | Micro frontends cart and catalog depend on each other, directly or indirectly, so none of them can be changed or deployed without the others.                                  |
| hub-like-dependency | account         | Micro frontend account integrates fragments of at least 3 other micro frontends in account/src/components/account-page.tsx, which makes it a central point of interdependence. |
| no-versioning       | cart            | Micro frontend cart is not versioned, so its consumers cannot pin the version they integrate with.                                                                             |

### cyclic-dependency: cart, catalog

- `cart/src/components/cart-page.tsx:10`: imports catalog/ProductCard (dynamic import)
- `catalog/src/components/product-list.tsx:9`: imports cart/MiniCart (dynamic import)

### hub-like-dependency: account

- `account/src/components/account-page.tsx:1`: imports modules of 3 micro frontends: cart, catalog, common

### no-versioning: cart

- `cart/package.json:1`: package.json has no version
- `account/module-federation.config.ts:13`: account references cart with a URL that has no version segment: cart@http://localhost:3102/cart/mf-manifest.json
- `catalog/module-federation.config.ts:13`: catalog references cart with a URL that has no version segment: cart@http://localhost:3102/cart/mf-manifest.json
- `shell/module-federation.config.ts:8`: shell references cart with a URL that has no version segment: cart@http://localhost:3102/cart/mf-manifest.json

## Warnings

No warnings.
