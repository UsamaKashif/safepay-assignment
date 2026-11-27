import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { PendingLink } from "@/components/PendingLink";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, prefetch: jest.fn(), replace: jest.fn() }),
  usePathname: () => "/",
}));

beforeEach(() => mockPush.mockClear());

describe("PendingLink", () => {
  it("renders a real anchor with the href", () => {
    render(<PendingLink href="/disputes">Disputes</PendingLink>);
    expect(screen.getByRole("link", { name: "Disputes" })).toHaveAttribute("href", "/disputes");
  });

  it("pushes via the router and prevents default on a plain click", () => {
    render(<PendingLink href="/disputes">Disputes</PendingLink>);
    const notPrevented = fireEvent.click(screen.getByRole("link"));
    expect(notPrevented).toBe(false);
    expect(mockPush).toHaveBeenCalledWith("/disputes", { scroll: undefined });
  });

  it.each([["ctrlKey"], ["metaKey"], ["shiftKey"], ["altKey"]])("leaves %s clicks to the browser", (key) => {
    render(<PendingLink href="/disputes">Disputes</PendingLink>);
    fireEvent.click(screen.getByRole("link"), { [key]: true });
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("ignores non-left buttons and other targets", () => {
    const { rerender } = render(<PendingLink href="/disputes">Disputes</PendingLink>);
    fireEvent.click(screen.getByRole("link"), { button: 1 });
    rerender(
      <PendingLink href="/disputes" target="_blank">
        Disputes
      </PendingLink>
    );
    fireEvent.click(screen.getByRole("link"));
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("runs the user onClick first and respects preventDefault", () => {
    const onClick = jest.fn((e: React.MouseEvent) => e.preventDefault());
    render(
      <PendingLink href="/disputes" onClick={onClick}>
        Disputes
      </PendingLink>
    );
    fireEvent.click(screen.getByRole("link"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("supports a children function and forwards the ref", () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <PendingLink href="/disputes" ref={ref}>
        {({ pending }) => <span>{pending ? "busy" : "idle"}</span>}
      </PendingLink>
    );
    expect(screen.getByText("idle")).toBeInTheDocument();
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
  });
});
