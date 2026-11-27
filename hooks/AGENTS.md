# hooks/

Client hooks (`"use client"`). Used by interactive leaves; server components import the results via props or initial data instead.

- `use-transactions.ts`: React Query wrapper for `GET /api/transactions`; query key `["transactions", query]`; accepts optional SSR `initialData` when it matches the current URL query.
- `use-merchant.ts`: `useMerchant(id, initialData)` for `GET /api/merchants/[id]`; `useUpdatePayoutSchedule` for optimistic PATCH with rollback toasts and `router.refresh()` on settle.
- `use-disputes.ts`: `disputesQueryKey`; `useDisputes(initialData, merchantNames)` for `GET /api/disputes` with `merchantName` joined from the map; `useUpdateDisputeStatus({ simulateError? })` for optimistic `PATCH /api/disputes` (`applyStatusChange` in `onMutate`; on error only the failed row is restored, so concurrent changes to other rows survive; sonner toasts; server merge in `onSuccess`; invalidate + `router.refresh()` only once the last in-flight change settles, keyed by `updateDisputeStatusMutationKey`). `usePendingDisputeIds()` returns the ids with a change in flight (all pending mutations, not just the latest) to disable those rows. Exports `DisputeWithMerchant`.