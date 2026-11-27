import { render, screen, within } from "@testing-library/react";
import {
  MerchantRecentPayoutsCard,
  PAYOUTS_EMPTY_COPY,
} from "@/components/merchant/MerchantRecentPayoutsCard";
import { MerchantRiskIndicatorsCard } from "@/components/merchant/MerchantRiskIndicatorsCard";
import { MerchantStatusAlert } from "@/components/merchant/MerchantStatusAlerts";
import { getMerchantById } from "@/lib/data";
import type { Transaction } from "@/lib/data";
import { getSucceededTransactionsForMerchant } from "@/lib/merchant";

beforeAll(() => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const withVolume = getMerchantById("mrc_001")!;
const zeroVolume = getMerchantById("mrc_004")!;
const watchNotes = getMerchantById("mrc_002")!;
const suspendedWithNotes = getMerchantById("mrc_003")!;

function succeededTxn(id: string, merchantId: string): Transaction {
  return {
    id,
    merchantId,
    amount: 1200,
    currency: "PKR",
    status: "succeeded",
    createdAt: "2024-03-01T10:00:00.000Z",
    cardBrand: "Visa",
    cardLast4: "4242",
  };
}

describe("MerchantRecentPayoutsCard", () => {
  it("lists payout rows when settled transactions exist", () => {
    const payouts = getSucceededTransactionsForMerchant("mrc_001");
    render(
      <MerchantRecentPayoutsCard payouts={payouts} emptyReason="none-settled" />
    );

    expect(
      screen.getByText(/derived from settled \(succeeded\) transactions/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /reference/i })).toBeInTheDocument();
    expect(screen.getByText("txn_1001")).toBeInTheDocument();
  });

  it.each([
    ["no-volume", PAYOUTS_EMPTY_COPY["no-volume"].title],
    ["suspended", PAYOUTS_EMPTY_COPY.suspended.title],
    ["none-settled", PAYOUTS_EMPTY_COPY["none-settled"].title],
  ] as const)("shows empty copy for reason %s", (reason, title) => {
    render(
      <MerchantRecentPayoutsCard payouts={[]} emptyReason={reason} />
    );
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(
      screen.getByText(PAYOUTS_EMPTY_COPY[reason].description)
    ).toBeInTheDocument();
  });

  it("renders multiple payout rows from props", () => {
    const payouts = [
      succeededTxn("txn_a", "mrc_001"),
      succeededTxn("txn_b", "mrc_001"),
    ];
    render(
      <MerchantRecentPayoutsCard payouts={payouts} emptyReason="none-settled" />
    );
    expect(screen.getByText("txn_a")).toBeInTheDocument();
    expect(screen.getByText("txn_b")).toBeInTheDocument();
  });
});

describe("MerchantRiskIndicatorsCard", () => {
  it("shows risk rating and notes", () => {
    render(<MerchantRiskIndicatorsCard merchant={suspendedWithNotes} />);

    const card = screen.getByText("Risk indicators").closest("section");
    expect(card).not.toBeNull();
    const scoped = within(card as HTMLElement);

    expect(scoped.getByText("High risk")).toBeInTheDocument();
    expect(
      scoped.getByText("Account under review after chargeback spike")
    ).toBeInTheDocument();
  });

  it("shows the new-merchant row for zero-volume merchants", () => {
    render(<MerchantRiskIndicatorsCard merchant={zeroVolume} />);
    expect(screen.getByText(/new merchant/i)).toBeInTheDocument();
  });
});

describe("MerchantStatusAlert", () => {
  it("renders the new-merchant notice for a zero-volume merchant", () => {
    render(<MerchantStatusAlert merchant={zeroVolume} />);

    const status = screen.getByRole("status");
    expect(within(status).getByText("New merchant")).toBeInTheDocument();
    expect(
      within(status).getByText("New merchant; awaiting first transactions")
    ).toBeInTheDocument();
  });

  it("renders watch and suspended alerts with titles and icons (by title)", () => {
    const { rerender } = render(<MerchantStatusAlert merchant={watchNotes} />);
    expect(screen.getByText("Merchant on watchlist")).toBeInTheDocument();

    rerender(<MerchantStatusAlert merchant={suspendedWithNotes} />);
    expect(screen.getByText("Merchant suspended")).toBeInTheDocument();
  });

  it("renders nothing extra for a typical active merchant with volume", () => {
    render(<MerchantStatusAlert merchant={withVolume} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});