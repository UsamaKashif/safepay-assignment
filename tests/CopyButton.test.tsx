import { act, fireEvent, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { CopyButton } from "@/components/merchant/CopyButton";
import { TooltipProvider } from "@/components/ui/tooltip";

jest.mock("sonner", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

beforeAll(() => {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  global.ResizeObserver = ResizeObserverMock;
});

beforeEach(() => {
  jest.clearAllMocks();
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText: jest.fn().mockResolvedValue(undefined),
    },
  });
});

afterEach(() => {
  jest.useRealTimers();
});

function renderCopyButton() {
  return render(
    <TooltipProvider>
      <CopyButton value="owner@example.com" label="email" />
    </TooltipProvider>
  );
}

describe("CopyButton", () => {
  it("renders with aria-label Copy email", () => {
    renderCopyButton();
    expect(screen.getByRole("button", { name: "Copy email" })).toBeInTheDocument();
  });

  it("calls navigator.clipboard.writeText with the value on click", async () => {
    renderCopyButton();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy email" }));
    });

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("owner@example.com");
    expect(toast.success).toHaveBeenCalledWith("Email copied");
  });

  it("shows tooltip text on focus", async () => {
    renderCopyButton();
    const button = screen.getByRole("button", { name: "Copy email" });

    await act(async () => {
      fireEvent.focus(button);
    });

    expect(await screen.findByRole("tooltip")).toHaveTextContent("Copy email");
  });

  it("switches to the copied state after click", async () => {
    jest.useFakeTimers();
    renderCopyButton();
    const button = screen.getByRole("button", { name: "Copy email" });

    await act(async () => {
      fireEvent.click(button);
      await Promise.resolve();
    });

    expect(button.querySelector("svg.lucide-check")).toBeInTheDocument();
    expect(toast.success).toHaveBeenCalledWith("Email copied");

    await act(async () => {
      jest.advanceTimersByTime(1500);
    });

    expect(button.querySelector("svg.lucide-copy")).toBeInTheDocument();
  });
});
