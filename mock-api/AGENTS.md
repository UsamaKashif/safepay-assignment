# mock-api/

JSON seeds (merchants, transactions, disputes): source of truth, no external backend.

- Import only through `lib/data.ts`, never from components or pages.
- Keep the edge cases: active/watchlist/suspended/new merchants, failed and manual-review transactions, resolved disputes, merchants with no volume.
- Treat as read-only at runtime; mutations are in-memory and never written back.
- If you change the shape, update the derived types' consumers and tests.
