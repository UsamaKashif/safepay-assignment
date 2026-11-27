# components/disputes/

Disputes page (`/disputes`) client view and status controls.

- `DisputesView` — `PageHeader` + `SectionCard` (`icon={Scale}`, `flush`) wrapping status tabs (in `actions`), count row, `DataTable` at every width (secondary columns hide responsively, like the transactions table); server list via `useDisputes` + `useUpdateDisputeStatus` (optimistic status + `resolvedAt`, rollback toasts). Demo checkbox toggles `simulateError` on the next PATCH (same pattern as merchant payout card).
- `DisputeStatusSelect` — Select trigger styled as the status tone pill (not a nested `Badge`); optional `disabled` while that row's mutation is pending.
- `DisputeDateWithTooltip` — `FormattedDate` + UTC tooltip; `showNotResolvedSrOnly` on Resolved cells.