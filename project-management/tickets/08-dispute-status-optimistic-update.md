# 08: Inline dispute status change with optimistic update

**What to build:** On `/disputes`, a user changes a dispute's status inline and the row updates instantly. Resolving a dispute sets its resolution timestamp. Failures roll back and show an error toast.

**Blocked by:** 07

**Status:** done

- [x] `PATCH /api/disputes` validates `{ id, status }`, updates the in-memory data, and returns `400` for bad input and `404` for an unknown id
- [x] Moving a dispute to `won` or `lost` sets `resolvedAt`; moving it back to `new` or `investigating` clears it
- [x] A labelled inline status select on each row (reusable form control)
- [x] React Query `useMutation` writes optimistically, rolls back with a sonner toast on error and invalidates on settle; the optimistic `resolvedAt` shows immediately
- [x] The failure path can be triggered manually and is documented
- [x] A test covers the PATCH handler (resolving sets the timestamp, 400, 404)
- [x] Matching `DELIVERABLES.md` items ticked
