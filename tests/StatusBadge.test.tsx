import { render, screen } from "@testing-library/react";
import { CircleCheck } from "lucide-react";
import {
  DisputeStatusBadge,
  MerchantStatusBadge,
  NewMerchantBadge,
  RiskBadge,
  StatusBadge,
  TransactionStatusBadge,
} from "@/components/StatusBadge";

function getIcon(label: string) {
  return screen.getByText(label).querySelector("svg");
}

describe("StatusBadge", () => {
  it("renders the label with a decorative icon and the tone classes", () => {
    render(<StatusBadge tone="success" icon={CircleCheck} label="Succeeded" />);
    const badge = screen.getByText("Succeeded");
    expect(badge).toHaveClass("bg-success-soft", "text-success-ink", "h-6", "text-xs");
    const icon = getIcon("Succeeded");
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon).toHaveClass("size-3.5");
  });
});

describe("domain badges", () => {
  it.each([
    ["succeeded", "Succeeded", "bg-success-soft"],
    ["pending", "Pending", "bg-muted"],
    ["refunded", "Refunded", "border"],
    ["failed", "Failed", "bg-danger-soft"],
    ["manual_review", "Manual review", "bg-warning-soft"],
  ] as const)("TransactionStatusBadge %s", (status, label, toneClass) => {
    render(<TransactionStatusBadge status={status} />);
    expect(screen.getByText(label)).toHaveClass(toneClass);
    expect(getIcon(label)).toBeInTheDocument();
  });

  it.each([
    ["active", "Active", "bg-success-soft"],
    ["watch", "Watchlist", "bg-warning-soft"],
    ["suspended", "Suspended", "bg-danger-soft"],
  ] as const)("MerchantStatusBadge %s", (status, label, toneClass) => {
    render(<MerchantStatusBadge status={status} />);
    expect(screen.getByText(label)).toHaveClass(toneClass);
    expect(getIcon(label)).toBeInTheDocument();
  });

  it.each([
    ["low", "Low risk", "bg-success-soft"],
    ["medium", "Medium risk", "bg-warning-soft"],
    ["high", "High risk", "bg-danger-soft"],
  ] as const)("RiskBadge %s", (risk, label, toneClass) => {
    render(<RiskBadge risk={risk} />);
    expect(screen.getByText(label)).toHaveClass(toneClass);
    expect(getIcon(label)).toBeInTheDocument();
  });

  it.each([
    ["new", "New", "bg-warning-soft"],
    ["investigating", "Investigating", "bg-primary-soft"],
    ["won", "Won", "bg-success-soft"],
    ["lost", "Lost", "bg-danger-soft"],
  ] as const)("DisputeStatusBadge %s", (status, label, toneClass) => {
    render(<DisputeStatusBadge status={status} />);
    expect(screen.getByText(label)).toHaveClass(toneClass);
    expect(getIcon(label)).toBeInTheDocument();
  });

  it("NewMerchantBadge renders the derived info badge", () => {
    render(<NewMerchantBadge />);
    expect(screen.getByText("New")).toHaveClass("bg-primary-soft", "text-primary");
    expect(getIcon("New")).toBeInTheDocument();
  });

  it("falls back to a neutral badge with the raw value for unknown statuses", () => {
    render(<TransactionStatusBadge status="chargeback" />);
    const badge = screen.getByText("chargeback");
    expect(badge).toHaveClass("bg-muted", "text-muted-foreground");
    expect(getIcon("chargeback")).toBeInTheDocument();
  });

  it("does not treat Object.prototype keys as known statuses", () => {
    render(<DisputeStatusBadge status="constructor" />);
    expect(screen.getByText("constructor")).toHaveClass("bg-muted");
  });
});
