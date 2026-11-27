import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeToggle } from "@/components/app-shell/ThemeToggle";
import { TooltipProvider } from "@/components/ui/tooltip";

const setTheme = jest.fn();

beforeAll(() => {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  global.ResizeObserver = ResizeObserverMock;
});

jest.mock("next-themes", () => ({
  useTheme: jest.fn(),
}));

import { useTheme } from "next-themes";

function renderToggle() {
  return render(
    <TooltipProvider>
      <ThemeToggle />
    </TooltipProvider>
  );
}

beforeEach(() => {
  setTheme.mockClear();
});

describe("ThemeToggle", () => {
  it('in light mode names the button "Switch to dark theme" and setTheme("dark") on click', async () => {
    (useTheme as jest.Mock).mockReturnValue({ resolvedTheme: "light", setTheme });
    renderToggle();
    const button = await waitFor(() =>
      screen.getByRole("button", { name: "Switch to dark theme" })
    );
    await userEvent.click(button);
    expect(setTheme).toHaveBeenCalledWith("dark");
  });

  it('in dark mode names the button "Switch to light theme" and setTheme("light") on click', async () => {
    (useTheme as jest.Mock).mockReturnValue({ resolvedTheme: "dark", setTheme });
    renderToggle();
    const button = await waitFor(() =>
      screen.getByRole("button", { name: "Switch to light theme" })
    );
    await userEvent.click(button);
    expect(setTheme).toHaveBeenCalledWith("light");
  });

  it("is reachable by keyboard (Tab focus, Enter toggles)", async () => {
    (useTheme as jest.Mock).mockReturnValue({ resolvedTheme: "light", setTheme });
    const user = userEvent.setup();
    renderToggle();
    const button = await waitFor(() =>
      screen.getByRole("button", { name: "Switch to dark theme" })
    );
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(setTheme).toHaveBeenCalledWith("dark");
  });
});