# mfe-smells report: fixtures/store-clean

- Tool: mfe-smells 0.1.0
- Analyzed at: 2026-11-30T04:15:34.468Z (122 ms)
- Hub threshold: 3
- Micro frontends: 5, edges: 6
- Findings: 0, warnings: 0

## Micro frontends

| Name    | Version | Host | Exposes                  | Remotes                | Remote imports |
| ------- | ------- | ---- | ------------------------ | ---------------------- | -------------- |
| account | 1.0.0   | no   | AccountPage              | common                 | 2              |
| cart    | 1.0.0   | no   | CartPage, MiniCart       | common                 | 3              |
| catalog | 1.0.0   | no   | ProductCard, ProductList | common                 | 2              |
| common  | 1.0.0   | no   | Button, PriceTag         | -                      | 0              |
| shell   | 1.0.0   | yes  | -                        | account, cart, catalog | 4              |

## Edges

| From    | To      | Modules            |
| ------- | ------- | ------------------ |
| account | common  | Button, PriceTag   |
| cart    | common  | Button, PriceTag   |
| catalog | common  | Button, PriceTag   |
| shell   | account | AccountPage        |
| shell   | cart    | CartPage, MiniCart |
| shell   | catalog | ProductList        |

## Findings

No anti-patterns found.

## Warnings

No warnings.
