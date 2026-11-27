# components/merchant/

Merchant details (`/merchants/[id]`) leaf components. Prefer server data on the page; keep client boundaries small. Panels are `SectionCard`s (tray cards, `components/SectionCard.tsx`).

- `CopyButton` — generic clipboard button (`value`, `label`) with sonner toast, tooltip, and a temporary copied/check state. Used for merchant id and contact email on the merchant page.
- `PayoutScheduleForm` — radio form that mirrors `value` except for an unsaved draft (cleared on submit), so optimistic writes and rollbacks need no resync effects; radios + button disabled while `isSaving`. The options are one stacked, divided, bordered group; the whole row is the click target (the label's `::after` covers it) and the checked row is `bg-primary-soft` (pure CSS via `has-data-[state=checked]`).
- `MerchantPayoutScheduleCard` — `SectionCard` (`CalendarClock`); React Query optimistic PATCH for payout schedule; demo “simulate error” checkbox.
- `MerchantRiskIndicatorsCard` — `SectionCard` (`ShieldCheck`) around a server-friendly `<dl>`: label left, badge or value right (badges `w-fit`), hairline dividers; Notes stack label over text. `isNewMerchant` adds a profile row. No explainer sentences.
- `MerchantStatusAlert` — watch / suspended / new-merchant notices (icon + title; new uses `role="status"`).
- `MerchantRecentPayoutsCard` — client; `SectionCard` (`Banknote`, `flush`, description "From settled transactions"); the table `caption` is sr-only; `emptyReason` drives `PAYOUTS_EMPTY_COPY` for settled-transaction-derived payouts.
- `RecordMerchantView({ merchantId })` — client; renders `null`, records the view on mount. The page renders it after the `notFound()` check, so the page stays a server component.

Page KPIs (`app/merchants/[id]/page.tsx`) are four `MetricCard`s with icon tiles: Total volume (`Rs 0` plus "No processed volume yet" at zero volume), Monthly growth (value, Growing/Declining/No change chip and "vs last month"; "—" at zero volume), Pending payout (`TickMeter` of pending / total volume, omitted at zero volume) and Payout schedule.

Use theme tokens only. Fetch/React Query lives in hooks + card, not in presentational form.
