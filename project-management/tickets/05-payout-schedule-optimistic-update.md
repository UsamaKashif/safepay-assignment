# 05: Payout schedule optimistic update

**What to build:** On the merchant page, a user changes the payout schedule and sees it update instantly. If the server rejects the change, the UI rolls back and shows an error toast.

**Blocked by:** 04

**Status:** done

- [x] `PATCH /api/merchants/[id]` validates `payoutSchedule` (daily / weekly / monthly / manual), updates the in-memory data and returns the updated merchant; returns `400` for invalid input and `404` for an unknown id
- [x] A reusable, typed form component with a labelled select and a submit state
- [x] React Query `useMutation`: `onMutate` takes a snapshot and writes optimistically, `onError` rolls back and shows a sonner toast, `onSettled` invalidates
- [x] Success shows a confirmation toast, and the control is disabled while the request is pending
- [x] A way to trigger the failure path manually (e.g. an invalid value or a documented test hook) so reviewers can see the rollback
- [x] A test covers the PATCH handler (success, 400, 404) and/or the optimistic rollback
- [x] Matching `DELIVERABLES.md` items ticked
