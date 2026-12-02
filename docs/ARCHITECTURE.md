# SOO architecture notes

## Why a city object, not a config flag

Delivery economics differ per city: currency, base fee, per-km rate, zones, minimum order, and which
services are live. `City` in `src/lib/types.ts` carries all of it, and every store, rider, order and
promo points at a `city_id`. Adding Burao is one row plus its zones — no schema change, no code
branch. The admin console writes the same fields the SQL seed does.

## Money

All amounts are integers in minor units (cents). Formatting lives in `src/lib/format.ts` and is
currency-aware (`USD`, `SLSH`). No floating point arithmetic touches a total.

## State

The demo build keeps mutable state in React context providers so the whole product is explorable
without a backend:

| Provider | Responsibility | Persistence |
|---|---|---|
| `CityProvider` | active city, admin city overrides, new cities | `localStorage` |
| `CartProvider` | single-store cart, note, zone | `localStorage` |
| `OrdersProvider` | order history, status transitions, ratings | `localStorage` |
| `AddressProvider` | saved addresses per city | `localStorage` |
| `SessionProvider` | Supabase session or demo user | Supabase cookies / `localStorage` |
| `ToastProvider` | success / error notifications | — |

When Supabase is configured, session and profile come from the server; everything else is a drop-in
swap for queries once server actions land.

## Order lifecycle

```
pending → confirmed → preparing → ready_for_pickup → rider_assigned
        → picked_up → on_the_way → delivered
```

`cancelled` is reachable from `pending`, `confirmed` and `preparing` (customer or merchant). The
tracking screen renders this flow from `order.timeline`, and the demo button advances a status so
the flow can be inspected without a merchant on the other side.

## Security

- `guard_order_write` forces `customer_id = auth.uid()`, recomputes `total_cents` and pins the
  initial status — a crafted request cannot discount itself.
- `orders_update` allows only the owning merchant, assigned rider or admin.
- `log_order_status` writes an immutable audit trail.
- Storage policies keep rider documents private; store images are public-read.
- `is_admin()` / `owns_store()` are `security definer` with `search_path = public` to avoid recursive
  RLS evaluation and search-path injection.

## Extending

- **New service** (e.g. pharmacy): add to the `service_kind` enum, seed categories, add a service
  card. Store and product tables are already service-agnostic.
- **New payment method**: extend `payment_method`, add a provider adapter behind a server action,
  surface it only when enabled for the city.
- **Dispatch**: replace the demo "accept offer" with a server function that assigns the nearest
  online rider in the zone; `deliveries` already stores fees and timestamps.
